import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { env } from '../config/env';
import { IUser } from '../models/User';
import GoogleAdsConfig from '../models/GoogleAdsConfig';
import AccountRecord from '../models/AccountRecord';
import CampaignDraft from '../models/CampaignDraft';
import CampaignRecord from '../models/CampaignRecord';
import ReportQuery from '../models/ReportQuery';
import ApiAuditLog from '../models/ApiAuditLog';
import { logApiCall } from '../utils/apiLogger';
import { Types } from 'mongoose';
import { createError } from '../middleware/errorHandler';

import {
  listAccessibleCustomers,
  getCustomer,
  createCustomerClient,
  inviteUser,
  AccessRole,
} from '../services/googleAds/accounts';
import {
  listCampaigns,
  createCampaign,
  mutateCampaignStatus,
  mutateCampaignBudget,
  createDemandGenCampaign,
  mutateCampaign,
  removeCampaign,
} from '../services/googleAds/campaigns';
import { runReport, runCustomQuery, ReportType } from '../services/googleAds/reports';
import { generateKeywordIdeas, createKeywordPlan } from '../services/googleAds/keywordPlanning';
import { assertTestModeAllowed } from '../services/googleAds/testModeGuard';
import { mutateUserLists, mutateUserListCustomerTypes, UserListOperation, UserListCustomerTypeOperation } from '../services/googleAds/userLists';
import {
  validateAccountName,
  validateCurrencyCode,
  validateTimezone,
  validateFinalUrl,
  assertTestModeManagerOnly,
  assertNeverBillingSetup,
} from '../services/googleAds/validation';

const router: Router = Router();
router.use(requireAuth);

function getUser(req: Request): IUser & { _id: Types.ObjectId } {
  return req.user as IUser & { _id: Types.ObjectId };
}

function getOpts(req: Request, loginCustomerId?: string) {
  const user = getUser(req);
  return {
    refreshToken: user.refreshToken,
    loginCustomerId: loginCustomerId?.trim() || undefined,
  };
}

function normalizeId(id: string): string {
  return id.replace(/-/g, '').trim();
}

function toCampaignDateTime(value: string | undefined, type: 'start' | 'end'): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  // Convert yyyy-MM-dd to yyyy-MM-dd HH:mm:ss
  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dateOnly) {
    const datePart = dateOnly[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  // Convert yyyy-MM-dd HH:mm:ss to day boundary
  const withSpace = trimmed.match(/^(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}$/);
  if (withSpace) {
    const datePart = withSpace[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  // Convert yyyy-MM-ddTHH:mm or yyyy-MM-ddTHH:mm:ss to yyyy-MM-dd HH:mm:ss
  const isoLike = trimmed.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/);
  if (isoLike) {
    const datePart = isoLike[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  return trimmed;
}

function toCampaignDateTimeForUpdate(value: string | undefined, type: 'start' | 'end'): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dateOnly) {
    const datePart = dateOnly[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  const withSpace = trimmed.match(/^(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}$/);
  if (withSpace) return trimmed;

  const isoLike = trimmed.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/);
  if (isoLike) {
    const datePart = isoLike[1] ?? '';
    const timePart = isoLike[2] ?? '00:00';
    const secPart = isoLike[3] ?? '00';
    return `${datePart} ${timePart}:${secPart}`;
  }

  return trimmed;
}

function isIsoDate(value?: string): boolean {
  if (!value) return false;
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isGoogleAdsDateTime(value?: string): boolean {
  if (!value) return false;
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value);
}

function assertCampaignMutationAllowed(customerId: string, loginCustomerId: string): void {
  if (!customerId) {
    throw createError('customerId is required', 400, 'MISSING_PARAM');
  }
  if (!loginCustomerId) {
    throw createError('loginCustomerId is required', 400, 'MISSING_PARAM');
  }
}

router.post('/config', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { managerCustomerId, testCustomerId, developerTokenStatus } = req.body as {
      managerCustomerId: string;
      testCustomerId?: string;
      developerTokenStatus: 'test' | 'explorer' | 'basic' | 'standard';
    };

    // Build update object - only include testCustomerId if provided
    const updateData: Record<string, unknown> = {
      managerCustomerId,
      developerTokenStatus,
      testModeEnabled: env.GOOGLE_ADS_TEST_MODE,
    };
    if (testCustomerId !== undefined) {
      updateData.testCustomerId = testCustomerId;
    }

    const config = await GoogleAdsConfig.findOneAndUpdate(
      { userId: user._id },
      updateData,
      { upsert: true, new: true }
    );

    res.json(config);
  } catch (err) {
    next(err);
  }
});

router.get('/config', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const config = await GoogleAdsConfig.findOne({ userId: user._id });
    res.json(config ?? null);
  } catch (err) {
    next(err);
  }
});

router.get('/accounts/records', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const records = await AccountRecord.find({ userId: user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    next(err);
  }
});

router.get('/accounts', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const opts = getOpts(req);

    // Fetch local account records to supplement parentMccId info
    const localRecords = await AccountRecord.find({ userId: user._id });
    const localRecordMap = new Map<string, { managerId: string; name: string; currency: string; timezone: string }>();
    localRecords.forEach(record => {
      localRecordMap.set(record.customerId.replace(/-/g, ''), {
        managerId: record.managerCustomerId,
        name: record.name,
        currency: record.currency,
        timezone: record.timezone,
      });
    });

    const list = await listAccessibleCustomers(opts);

    await logApiCall({
      userId: user._id,
      customerId: opts.loginCustomerId || 'N/A',
      actionType: 'LIST_ACCOUNTS',
      service: 'CustomerService',
      method: 'ListAccessibleCustomers',
      requestSummary: 'listAccessibleCustomers',
      responseStatus: 200,
    });

    const details = await Promise.allSettled(
      list.resourceNames.map((rn) => {
        const id = rn.split('/')[1];
        return getCustomer(id, opts);
      })
    );

    let accounts = details
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof getCustomer>>> => r.status === 'fulfilled')
      .map((r) => r.value);

    // Supplement parentMccId from local records if missing from API
    accounts = accounts.map(acc => {
      if (!acc.manager && !acc.parentMccId) {
        const localData = localRecordMap.get(acc.id.replace(/-/g, ''));
        if (localData) {
          return { ...acc, parentMccId: localData.managerId };
        }
      }
      return acc;
    });

    // Add customer accounts from local records that may not appear in API yet
    const apiAccountIds = new Set(accounts.map(a => a.id.replace(/-/g, '')));
    localRecords.forEach(record => {
      const normalizedId = record.customerId.replace(/-/g, '');
      if (!apiAccountIds.has(normalizedId)) {
        // Add as customer account from local record
        accounts.push({
          id: record.customerId,
          descriptiveName: record.name,
          currencyCode: record.currency,
          timeZone: record.timezone,
          status: 'ENABLED', // Assume enabled since we just created it
          manager: false,
          testAccount: record.isTest,
          resourceName: `customers/${record.customerId}`,
          parentMccId: record.managerCustomerId,
        });
      }
    });

    const productionAccountsBlocked = false;

    // Classify accounts into manager and customer accounts
    const managerAccounts = accounts.filter(acc => acc.manager);
    const customerAccounts = accounts.filter(acc => !acc.manager);

    res.json({
      success: true,
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      managerAccounts,
      customerAccounts,
      productionAccountsBlocked,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/accounts/create-test-client', async (req: Request, res: Response, next: NextFunction) => {
  const user = getUser(req);
  const requestStartTime = Date.now();

  // Prepare audit log entry (will be updated with final status)
  let auditLogEntry: InstanceType<typeof ApiAuditLog> | null = null;

  try {
    // 1. Check configuration
    const config = await GoogleAdsConfig.findOne({ userId: user._id });
    if (!config) {
      res.status(400).json({
        success: false,
        code: 'CONFIG_MISSING',
        message: 'Google Ads configuration is missing. Please configure your Google Ads settings first.',
        suggestion: 'Navigate to Settings to configure your Google Ads API credentials.',
      });
      return;
    }

    // 2. Extract and validate input
    const { accountName, currencyCode, timeZone, loginCustomerId } = req.body as {
      accountName: string;
      currencyCode: string;
      timeZone: string;
      loginCustomerId?: string;
    };

    const effectiveManagerId = loginCustomerId || config.managerCustomerId;
    const effectiveLoginId = loginCustomerId || config.managerCustomerId;

    // 3. Validate all inputs
    try {
      validateAccountName(accountName);
      validateCurrencyCode(currencyCode);
      validateTimezone(timeZone);
      assertNeverBillingSetup(req.body);
    } catch (validationErr: any) {
      res.status(400).json({
        success: false,
        code: validationErr.code || 'VALIDATION_ERROR',
        message: validationErr.message,
        suggestion: 'Please check your input and try again.',
      });
      return;
    }

    // 4. TEST MODE: Require a manager customer ID for explicit routing
    if (env.GOOGLE_ADS_TEST_MODE) {
      try {
        assertTestModeManagerOnly(effectiveManagerId);
      } catch (testModeErr: any) {
        res.status(403).json({
          success: false,
          code: 'TEST_MODE_MANAGER_ONLY',
          message: testModeErr.message || 'Invalid manager customer ID for TEST MODE.',
          technicalDetails: {
            attemptedManagerId: effectiveManagerId,
            mode: 'TEST',
          },
          suggestion: 'Please provide a valid manager customer ID or update your Google Ads configuration.',
        });
        return;
      }
    }

    // 5. Create audit log entry for this attempt
    auditLogEntry = await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email,
      action: 'CREATE_CUSTOMER_CLIENT',
      apiMethod: 'CustomerService.CreateCustomerClient',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId: effectiveLoginId,
      managerCustomerId: effectiveManagerId,
      requestPayload: { accountName, currencyCode, timeZone, loginCustomerId },
      status: 'FAILED', // Will update to SUCCESS if creation succeeds
    });

    // 6. Call Google Ads API
    const opts = getOpts(req, effectiveLoginId);
    const result = await createCustomerClient(
      { managerCustomerId: effectiveManagerId, accountName, currency: currencyCode, timezone: timeZone },
      opts
    );

    // 7. Extract customer ID from resource name
    const parts = result.resourceName.split('/');
    const newCustomerId = parts[parts.length - 1] ?? parts[1] ?? '';

    // 8. Save account record
    await AccountRecord.create({
      userId: user._id,
      customerId: newCustomerId,
      managerCustomerId: effectiveManagerId,
      name: accountName,
      currency: currencyCode,
      timezone: timeZone,
      isTest: true,
    });

    // 9. Update audit log with success
    await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
      status: 'SUCCESS',
      responsePayload: { resourceName: result.resourceName, customerId: newCustomerId },
      createdCustomerId: newCustomerId,
      resourceName: result.resourceName,
    });

    // 10. Log to legacy API logger for backward compatibility
    await logApiCall({
      userId: user._id,
      customerId: newCustomerId,
      actionType: 'CREATE_ACCOUNT',
      service: 'CustomerService',
      method: 'CreateCustomerClient',
      requestSummary: JSON.stringify({ accountName, currency: currencyCode, timezone: timeZone }),
      responseStatus: 200,
    });

    // 11. Return success response
    res.json({
      success: true,
      message: 'Test account created successfully',
      customerId: newCustomerId,
      resourceName: result.resourceName,
      apiMethod: 'CustomerService.CreateCustomerClient',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
    });
  } catch (err: any) {
    // Handle Google Ads API errors
    const errorCode = err.code || 'GOOGLE_ADS_API_ERROR';
    const errorMessage = err.message || 'An error occurred while calling the Google Ads API';

    // Update audit log with failure if it was created
    if (auditLogEntry) {
      await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
        status: 'FAILED',
        errorCode: errorCode,
        errorMessage: errorMessage,
        responsePayload: { error: err.toString(), stack: err.stack },
      });
    }

    // Determine appropriate status code and response
    let statusCode = 500;
    let code = 'GOOGLE_ADS_API_ERROR';
    let suggestion = 'Please try again or contact support if the issue persists.';

    if (errorMessage.includes('developer token') || errorMessage.includes('DeveloperToken')) {
      statusCode = 403;
      code = 'DEVELOPER_TOKEN_DENIED';
      suggestion = 'Please check your developer token status in the Google Ads API Center.';
    } else if (errorMessage.includes('permission') || errorMessage.includes('PERMISSION')) {
      statusCode = 403;
      code = 'PERMISSION_DENIED';
      suggestion = 'Please verify your OAuth scopes and account access permissions.';
    } else if (errorMessage.includes('network') || errorMessage.includes('ECONNREFUSED')) {
      statusCode = 503;
      code = 'NETWORK_ERROR';
      suggestion = 'Please check your internet connection and try again.';
    }

    res.status(statusCode).json({
      success: false,
      code,
      message: errorMessage,
      technicalDetails: {
        originalError: err.toString(),
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      },
      suggestion,
    });
  }
});

// GET /api/google-ads/audit-logs - Retrieve audit logs for account creation
router.get('/audit-logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const action = req.query['action'] as string | undefined;
    const limit = Math.min(parseInt(req.query['limit'] as string || '10', 10), 100);

    const query: Record<string, unknown> = { userId: user._id };
    if (action) {
      query.action = action;
    }

    const logs = await ApiAuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({
      success: true,
      logs: logs.map((log) => ({
        _id: log._id.toString(),
        userEmail: log.userEmail,
        action: log.action,
        apiMethod: log.apiMethod,
        mode: log.mode,
        loginCustomerId: log.loginCustomerId,
        managerCustomerId: log.managerCustomerId,
        createdCustomerId: log.createdCustomerId,
        resourceName: log.resourceName,
        status: log.status,
        errorCode: log.errorCode,
        errorMessage: log.errorMessage,
        createdAt: log.createdAt,
      })),
      count: logs.length,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/accounts/:customerId/invite-user', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId } = req.params;
    const { emailAddress, accessRole } = req.body as { emailAddress: string; accessRole: AccessRole };

    if (!emailAddress || !accessRole) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'emailAddress and accessRole are required' } });
      return;
    }

    const opts = getOpts(req);
    const result = await inviteUser({ customerId, emailAddress, accessRole }, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'INVITE_USER',
      service: 'CustomerUserAccessInvitationService',
      method: 'MutateCustomerUserAccessInvitation',
      requestSummary: JSON.stringify({ emailAddress, accessRole }),
      responseStatus: 200,
    });

    res.json({ resourceName: result.resourceName });
  } catch (err) {
    next(err);
  }
});

router.post('/accounts/:customerId/user-lists', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId } = req.params;
    const { operations } = req.body as { operations: UserListOperation[] };

    if (!operations?.length) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'operations array required' } });
      return;
    }

    const opts = getOpts(req);
    const result = await mutateUserLists(customerId, operations, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'MUTATE_USER_LISTS',
      service: 'UserListService',
      method: 'MutateUserLists',
      requestSummary: JSON.stringify({ operationCount: operations.length }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.patch('/accounts/:customerId/user-lists/:userListId/customer-types', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId } = req.params;
    const { operations } = req.body as { operations: UserListCustomerTypeOperation[] };

    if (!operations?.length) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'operations array required' } });
      return;
    }

    const opts = getOpts(req);
    const result = await mutateUserListCustomerTypes(customerId, operations, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'MUTATE_USER_LIST_CUSTOMER_TYPES',
      service: 'UserListCustomerTypeService',
      method: 'MutateUserListCustomerTypes',
      requestSummary: JSON.stringify({ operationCount: operations.length }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/campaigns', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const customerId = req.query['customerId'] as string;
    if (!customerId) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'customerId query param required' } });
      return;
    }

    const opts = getOpts(req);
    const campaigns = await listCampaigns(customerId, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'LIST_CAMPAIGNS',
      service: 'CampaignService',
      method: 'SearchCampaigns',
      requestSummary: `customerId=${customerId}`,
      responseStatus: 200,
    });

    res.json({ campaigns, testMode: env.GOOGLE_ADS_TEST_MODE });
  } catch (err) {
    next(err);
  }
});

router.post('/campaigns/draft', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId, draftPayload } = req.body as { customerId: string; draftPayload: Record<string, unknown> };

    assertTestModeAllowed(customerId);

    const draft = await CampaignDraft.create({
      userId: user._id,
      customerId,
      draftPayload,
      status: 'draft',
    });

    res.json(draft);
  } catch (err) {
    next(err);
  }
});

router.post('/campaigns/create', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const payload = req.body as {
      customerId: string;
      draftId?: string;
      campaignName: string;
      budgetName: string;
      budgetAmountMicros: number;
      startDate: string;
      endDate?: string;
      adGroupName: string;
      adGroupCpcBidMicros: number;
      keywords: Array<{ text: string; matchType: 'EXACT' | 'PHRASE' | 'BROAD' }>;
      headlines: string[];
      descriptions: string[];
      finalUrl: string;
    };

    const opts = getOpts(req);
    validateFinalUrl(payload.finalUrl);
    const result = await createCampaign(payload, opts);

    if (payload.draftId) {
      await CampaignDraft.findByIdAndUpdate(payload.draftId, {
        status: 'submitted',
        googleCampaignId: result.campaignResourceName,
      });
    }

    await logApiCall({
      userId: user._id,
      customerId: payload.customerId,
      actionType: 'CREATE_CAMPAIGN',
      service: 'CampaignService',
      method: 'MutateCampaigns',
      requestSummary: JSON.stringify({ name: payload.campaignName, status: 'PAUSED' }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    if (result.campaignResourceName) {
      const rnParts = result.campaignResourceName.split('/');
      const parsedCustomerId = rnParts[1] ?? payload.customerId;
      const campaignId = rnParts[3] ?? '';
      CampaignRecord.create({
        userId: user._id,
        userEmail: (user as any).email ?? '',
        customerId: parsedCustomerId,
        campaignId,
        resourceName: result.campaignResourceName,
        campaignName: payload.campaignName,
        status: 'PAUSED',
        googleAdsStatus: 'PAUSED',
        startDate: toCampaignDateTime(payload.startDate, 'start'),
        endDate: toCampaignDateTime(payload.endDate, 'end'),
        advertisingChannelType: 'SEARCH',
        budgetResourceName: result.budgetResourceName,
        budgetAmountMicros: payload.budgetAmountMicros,
        bidStrategyType: 'MANUAL_CPC',
        targetCpcMicros: payload.adGroupCpcBidMicros,
      }).catch((dbErr) => console.error('[CampaignRecord] failed to save SEARCH campaign:', dbErr?.message));
    }

    res.json({ campaignResourceName: result.campaignResourceName, requestId: result.requestId });
  } catch (err) {
    next(err);
  }
});

router.post('/campaigns/create-demand-gen', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const payload = req.body as {
      loginCustomerId?: string;
      customerId: string;
      campaignName: string;
      budgetAmountMicros: number;
      targetCpcMicros?: number;
      startDate: string;
      endDate?: string;
      adGroupName: string;
      headlines: string[];
      longHeadlines: string[];
      descriptions: string[];
      businessName: string;
      finalUrl: string;
      logoAssetName: string;
      logoImageBase64: string;
      youtubeVideoId: string;
      youtubeVideoTitle: string;
    };

    const opts = getOpts(req, payload.loginCustomerId);
    validateFinalUrl(payload.finalUrl);
    const result = await createDemandGenCampaign(payload, opts);

    await logApiCall({
      userId: user._id,
      customerId: payload.customerId,
      actionType: 'CREATE_DEMAND_GEN_CAMPAIGN',
      service: 'CampaignService',
      method: 'MutateCampaigns',
      requestSummary: JSON.stringify({ name: payload.campaignName, type: 'DEMAND_GEN', status: 'PAUSED' }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    if (result.campaignResourceName) {
      const rnParts = result.campaignResourceName.split('/');
      const parsedCustomerId = rnParts[1] ?? payload.customerId;
      const campaignId = rnParts[3] ?? '';
      CampaignRecord.create({
        userId: user._id,
        userEmail: (user as any).email ?? '',
        customerId: parsedCustomerId,
        campaignId,
        resourceName: result.campaignResourceName,
        campaignName: payload.campaignName,
        status: 'PAUSED',
        googleAdsStatus: 'PAUSED',
        startDate: toCampaignDateTime(payload.startDate, 'start'),
        endDate: toCampaignDateTime(payload.endDate, 'end'),
        advertisingChannelType: 'DEMAND_GEN',
        budgetResourceName: result.budgetResourceName,
        budgetAmountMicros: payload.budgetAmountMicros,
        bidStrategyType: 'TARGET_CPC',
        targetCpcMicros: payload.targetCpcMicros ?? 10_000_000,
      }).catch((dbErr) => console.error('[CampaignRecord] failed to save DEMAND_GEN campaign:', dbErr?.message));
    }

    res.json({
      success: true,
      budgetResourceName: result.budgetResourceName,
      campaignResourceName: result.campaignResourceName,
      adGroupResourceName: result.adGroupResourceName,
      logoAssetResourceName: result.logoAssetResourceName,
      videoAssetResourceName: result.videoAssetResourceName,
      adResourceName: result.adResourceName,
      requestId: result.requestId,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/campaigns/:campaignId', async (req: Request, res: Response, next: NextFunction) => {
  const user = getUser(req);
  const { campaignId } = req.params;
  const payload = req.body as {
    customerId?: string;
    loginCustomerId?: string;
    resourceName?: string;
    campaignName?: string;
    status?: 'ENABLED' | 'PAUSED';
    startDate?: string;
    endDate?: string;
    startDateTime?: string;
    endDateTime?: string;
    targetCpcMicros?: number;
    confirm?: boolean;
  };

  const customerId = payload.customerId?.trim() ?? '';
  const loginCustomerId = payload.loginCustomerId?.trim() ?? '';
  const resourceName = payload.resourceName?.trim() || `customers/${normalizeId(customerId)}/campaigns/${campaignId}`;

  let auditLogEntry: InstanceType<typeof ApiAuditLog> | null = null;

  try {
    if (!payload.confirm) {
      res.status(400).json({
        success: false,
        code: 'CONFIRMATION_REQUIRED',
        message: 'Frontend confirmation is required before mutating a campaign.',
      });
      return;
    }

    assertCampaignMutationAllowed(customerId, loginCustomerId);

    if (payload.startDate && !isIsoDate(payload.startDate)) {
      res.status(400).json({ success: false, code: 'INVALID_DATE', message: 'startDate must be YYYY-MM-DD' });
      return;
    }
    if (payload.endDate && !isIsoDate(payload.endDate)) {
      res.status(400).json({ success: false, code: 'INVALID_DATE', message: 'endDate must be YYYY-MM-DD' });
      return;
    }

    const normalizedStartDateTime =
      toCampaignDateTimeForUpdate(payload.startDateTime, 'start') ??
      toCampaignDateTimeForUpdate(payload.startDate, 'start');
    const normalizedEndDateTime =
      toCampaignDateTimeForUpdate(payload.endDateTime, 'end') ??
      toCampaignDateTimeForUpdate(payload.endDate, 'end');
    const normalizedTargetCpcMicros =
      payload.targetCpcMicros === undefined ? undefined : Number(payload.targetCpcMicros);

    if (normalizedStartDateTime && !isGoogleAdsDateTime(normalizedStartDateTime)) {
      res.status(400).json({
        success: false,
        code: 'INVALID_DATE',
        message: 'startDateTime must be YYYY-MM-DD HH:mm:ss',
      });
      return;
    }
    if (normalizedEndDateTime && !isGoogleAdsDateTime(normalizedEndDateTime)) {
      res.status(400).json({
        success: false,
        code: 'INVALID_DATE',
        message: 'endDateTime must be YYYY-MM-DD HH:mm:ss',
      });
      return;
    }
    if (
      normalizedTargetCpcMicros !== undefined &&
      (!Number.isFinite(normalizedTargetCpcMicros) || normalizedTargetCpcMicros <= 0)
    ) {
      res.status(400).json({
        success: false,
        code: 'INVALID_BUDGET',
        message: 'targetCpcMicros must be a positive number',
      });
      return;
    }

    if (
      !payload.campaignName &&
      !payload.status &&
      !normalizedStartDateTime &&
      !normalizedEndDateTime &&
      normalizedTargetCpcMicros === undefined
    ) {
      res.status(400).json({
        success: false,
        code: 'MISSING_PARAM',
        message: 'At least one updatable campaign field is required',
      });
      return;
    }
    const expectedPrefix = `customers/${normalizeId(customerId)}/campaigns/`;
    if (!resourceName.startsWith(expectedPrefix)) {
      res.status(400).json({
        success: false,
        code: 'INVALID_RESOURCE_NAME',
        message: 'resourceName must belong to the provided customerId.',
      });
      return;
    }

    auditLogEntry = await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'UPDATE_GOOGLE_ADS_CAMPAIGN',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId,
      managerCustomerId: loginCustomerId,
      requestPayload: {
        campaignId,
        customerId,
        loginCustomerId,
        resourceName,
        campaignName: payload.campaignName,
        status: payload.status,
        startDate: payload.startDate,
        endDate: payload.endDate,
        startDateTime: normalizedStartDateTime,
        endDateTime: normalizedEndDateTime,
        targetCpcMicros: normalizedTargetCpcMicros,
      },
      status: 'FAILED',
    });

    const opts = getOpts(req, loginCustomerId);
    const result = await mutateCampaign(
      {
        customerId,
        campaignId,
        resourceName,
        campaignName: payload.campaignName,
        status: payload.status,
        startDateTime: normalizedStartDateTime,
        endDateTime: normalizedEndDateTime,
        targetCpcMicros: normalizedTargetCpcMicros,
      },
      opts
    );

    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (payload.campaignName) updatePayload.campaignName = payload.campaignName;
    if (payload.status) {
      updatePayload.status = payload.status;
      updatePayload.googleAdsStatus = payload.status;
    }
    if (normalizedStartDateTime) updatePayload.startDate = normalizedStartDateTime;
    if (normalizedEndDateTime) updatePayload.endDate = normalizedEndDateTime;
    if (Number.isFinite(normalizedTargetCpcMicros) && Number(normalizedTargetCpcMicros) > 0) {
      updatePayload.targetCpcMicros = Number(normalizedTargetCpcMicros);
    }

    const updatedRecord = await CampaignRecord.findOneAndUpdate(
      { userId: user._id, campaignId, customerId: normalizeId(customerId), isDeleted: { $ne: true } },
      { $set: updatePayload },
      { new: true }
    ).lean();

    await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
      status: 'SUCCESS',
      responsePayload: {
        requestId: result.requestId,
        campaignRecordUpdated: Boolean(updatedRecord),
      },
    });

    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'UPDATE_CAMPAIGN_RECORD_AFTER_MUTATE',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId,
      managerCustomerId: loginCustomerId,
      requestPayload: { campaignId, customerId, updatePayload },
      responsePayload: { campaignRecordId: updatedRecord?._id?.toString() ?? null },
      status: 'SUCCESS',
    });

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'UPDATE_GOOGLE_ADS_CAMPAIGN',
      service: 'CampaignService',
      method: 'MutateCampaigns',
      requestSummary: JSON.stringify({ campaignId, customerId, loginCustomerId, update: updatePayload }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json({ success: true, requestId: result.requestId, campaign: updatedRecord });
  } catch (err: any) {
    if (auditLogEntry) {
      await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
        status: 'FAILED',
        errorCode: err?.code ?? 'FAILED_CAMPAIGN_MUTATE',
        errorMessage: err?.message ?? 'Failed to update campaign',
        responsePayload: {
          requestId: err?.requestId,
          googleAdsStatus: err?.googleAdsStatus,
          details: err?.googleAdsDetails,
        },
      }).catch(() => undefined);
    }

    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'FAILED_CAMPAIGN_MUTATE',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId: loginCustomerId || 'N/A',
      managerCustomerId: loginCustomerId || 'N/A',
      requestPayload: {
        action: 'update',
        campaignId,
        customerId,
        resourceName,
      },
      status: 'FAILED',
      errorCode: err?.code ?? 'FAILED_CAMPAIGN_MUTATE',
      errorMessage: err?.message ?? 'Failed to update campaign',
    }).catch(() => undefined);

    if (err?.code === 'TEST_MODE_ONLY') {
      res.status(403).json({
        success: false,
        code: 'TEST_MODE_ONLY',
        message: 'Only approved test customer accounts can be modified in TEST MODE.',
      });
      return;
    }

    next(err);
  }
});

router.delete('/campaigns/:campaignId', async (req: Request, res: Response, next: NextFunction) => {
  const user = getUser(req);
  const { campaignId } = req.params;
  const payload = req.body as {
    customerId?: string;
    loginCustomerId?: string;
    resourceName?: string;
    confirm?: boolean;
  };

  const customerId = payload.customerId?.trim() ?? '';
  const loginCustomerId = payload.loginCustomerId?.trim() ?? '';
  const resourceName = payload.resourceName?.trim() || `customers/${normalizeId(customerId)}/campaigns/${campaignId}`;
  let auditLogEntry: InstanceType<typeof ApiAuditLog> | null = null;

  try {
    if (!payload.confirm) {
      res.status(400).json({
        success: false,
        code: 'CONFIRMATION_REQUIRED',
        message: 'Frontend confirmation is required before removing a campaign.',
      });
      return;
    }

    assertCampaignMutationAllowed(customerId, loginCustomerId);
    const expectedPrefix = `customers/${normalizeId(customerId)}/campaigns/`;
    if (!resourceName.startsWith(expectedPrefix)) {
      res.status(400).json({
        success: false,
        code: 'INVALID_RESOURCE_NAME',
        message: 'resourceName must belong to the provided customerId.',
      });
      return;
    }

    auditLogEntry = await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'REMOVE_GOOGLE_ADS_CAMPAIGN',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId,
      managerCustomerId: loginCustomerId,
      requestPayload: {
        campaignId,
        customerId,
        loginCustomerId,
        resourceName,
      },
      status: 'FAILED',
    });

    const opts = getOpts(req, loginCustomerId);
    const result = await removeCampaign(customerId, resourceName, opts);

    const updatedRecord = await CampaignRecord.findOneAndUpdate(
      { userId: user._id, campaignId, customerId: normalizeId(customerId) },
      {
        $set: {
          status: 'REMOVED',
          googleAdsStatus: 'REMOVED',
          isDeleted: true,
          updatedAt: new Date(),
        },
      },
      { new: true }
    ).lean();

    await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
      status: 'SUCCESS',
      responsePayload: {
        requestId: result.requestId,
        campaignRecordUpdated: Boolean(updatedRecord),
      },
    });

    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'UPDATE_CAMPAIGN_RECORD_AFTER_MUTATE',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId,
      managerCustomerId: loginCustomerId,
      requestPayload: {
        campaignId,
        customerId,
        status: 'REMOVED',
        isDeleted: true,
      },
      responsePayload: { campaignRecordId: updatedRecord?._id?.toString() ?? null },
      status: 'SUCCESS',
    });

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'REMOVE_GOOGLE_ADS_CAMPAIGN',
      service: 'CampaignService',
      method: 'MutateCampaigns',
      requestSummary: JSON.stringify({ campaignId, customerId, loginCustomerId, remove: resourceName }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json({ success: true, requestId: result.requestId, campaign: updatedRecord });
  } catch (err: any) {
    if (auditLogEntry) {
      await ApiAuditLog.findByIdAndUpdate(auditLogEntry._id, {
        status: 'FAILED',
        errorCode: err?.code ?? 'FAILED_CAMPAIGN_MUTATE',
        errorMessage: err?.message ?? 'Failed to remove campaign',
        responsePayload: {
          requestId: err?.requestId,
          googleAdsStatus: err?.googleAdsStatus,
          details: err?.googleAdsDetails,
        },
      }).catch(() => undefined);
    }

    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'FAILED_CAMPAIGN_MUTATE',
      apiMethod: 'CampaignService.MutateCampaigns',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId: loginCustomerId || 'N/A',
      managerCustomerId: loginCustomerId || 'N/A',
      requestPayload: {
        action: 'remove',
        campaignId,
        customerId,
        resourceName,
      },
      status: 'FAILED',
      errorCode: err?.code ?? 'FAILED_CAMPAIGN_MUTATE',
      errorMessage: err?.message ?? 'Failed to remove campaign',
    }).catch(() => undefined);

    if (err?.code === 'TEST_MODE_ONLY') {
      res.status(403).json({
        success: false,
        code: 'TEST_MODE_ONLY',
        message: 'Only approved test customer accounts can be modified in TEST MODE.',
      });
      return;
    }

    next(err);
  }
});

router.patch('/campaigns/:campaignId/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId, status } = req.body as { customerId: string; status: 'ENABLED' | 'PAUSED' };
    const { campaignId } = req.params;

    const opts = getOpts(req);
    const result = await mutateCampaignStatus(customerId, campaignId, status, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'UPDATE_CAMPAIGN_STATUS',
      service: 'CampaignService',
      method: 'MutateCampaigns',
      requestSummary: JSON.stringify({ campaignId, status }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json({ success: true, requestId: result.requestId });
  } catch (err) {
    next(err);
  }
});

router.patch('/campaigns/:campaignId/budget', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId, loginCustomerId, budgetId, amountMicros, budgetName } = req.body as {
      customerId?: string;
      loginCustomerId?: string;
      budgetId?: string;
      amountMicros?: number;
      budgetName?: string;
    };

    const cleanCustomerId = customerId?.trim() ?? '';
    const cleanLoginCustomerId = loginCustomerId?.trim() ?? '';
    const cleanBudgetId = budgetId?.trim() ?? '';

    assertCampaignMutationAllowed(cleanCustomerId, cleanLoginCustomerId);
    if (!cleanBudgetId) {
      res.status(400).json({ success: false, code: 'MISSING_PARAM', message: 'budgetId is required' });
      return;
    }
    if (!Number.isFinite(amountMicros) || Number(amountMicros) <= 0) {
      res.status(400).json({ success: false, code: 'INVALID_BUDGET', message: 'amountMicros must be a positive number' });
      return;
    }

    const opts = getOpts(req, cleanLoginCustomerId);
    const result = await mutateCampaignBudget(
      cleanCustomerId,
      cleanBudgetId,
      Number(amountMicros),
      budgetName,
      opts
    );

    await CampaignRecord.findOneAndUpdate(
      {
        userId: user._id,
        customerId: normalizeId(cleanCustomerId),
        budgetResourceName: `customers/${normalizeId(cleanCustomerId)}/campaignBudgets/${cleanBudgetId}`,
      },
      { $set: { budgetAmountMicros: Number(amountMicros), updatedAt: new Date() } },
      { new: true }
    ).lean();

    await logApiCall({
      userId: user._id,
      customerId: cleanCustomerId,
      actionType: 'UPDATE_CAMPAIGN_BUDGET',
      service: 'CampaignBudgetService',
      method: 'MutateCampaignBudgets',
      requestSummary: JSON.stringify({
        budgetId: cleanBudgetId,
        amountMicros: Number(amountMicros),
        loginCustomerId: cleanLoginCustomerId,
        budgetName: budgetName?.trim() || undefined,
      }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json({ success: true, requestId: result.requestId });
  } catch (err) {
    next(err);
  }
});

router.post('/reports/run', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const { customerId: rawCustomerId, loginCustomerId: rawLoginId, query } = req.body as {
      customerId?: string;
      loginCustomerId?: string;
      query: string;
    };

    if (!query) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'query is required' } });
      return;
    }

    const customerId = rawCustomerId?.trim() || '';
    if (!customerId) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'customerId is required' } });
      return;
    }

    // Resolve loginCustomerId: body -> stored config
    let loginCustomerId = rawLoginId?.trim() || '';
    if (!loginCustomerId) {
      const config = await GoogleAdsConfig.findOne({ userId: user._id });
      loginCustomerId = config?.managerCustomerId?.trim() || '';
    }

    const opts = getOpts(req, loginCustomerId || undefined);
    const { rows, requestId } = await runCustomQuery(customerId, query, opts);

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'RUN_REPORT',
      service: 'GoogleAdsService',
      method: 'Search',
      requestSummary: query.slice(0, 200),
      responseStatus: 200,
      googleRequestId: requestId,
    });

    res.json({ rows, testMode: env.GOOGLE_ADS_TEST_MODE });
  } catch (err) {
    next(err);
  }
});

router.get('/reports/:reportType', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const reportType = req.params['reportType'] as ReportType;
    const customerId = req.query['customerId'] as string;
    const startDate = (req.query['startDate'] as string) ?? getDefaultStartDate();
    const endDate = (req.query['endDate'] as string) ?? getTodayDate();

    if (!customerId) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'customerId required' } });
      return;
    }

    const opts = getOpts(req);
    const { rows, gaql, requestId } = await runReport(customerId, reportType, { startDate, endDate }, opts);

    await ReportQuery.create({ userId: user._id, customerId, reportType, gaql, dateRange: { startDate, endDate } });

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'RUN_REPORT',
      service: 'GoogleAdsService',
      method: 'Search',
      requestSummary: `${reportType} ${startDate}–${endDate}`,
      responseStatus: 200,
      googleRequestId: requestId,
    });

    res.json({ rows, reportType, dateRange: { startDate, endDate }, testMode: env.GOOGLE_ADS_TEST_MODE });
  } catch (err) {
    next(err);
  }
});

router.get('/keyword-planning/ideas', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const customerId = req.query['customerId'] as string;
    const seedKeywords = String(req.query['keywords'] ?? '').split(',').map((k) => k.trim()).filter(Boolean);
    const url = req.query['url'] as string | undefined;
    const languageId = req.query['languageId'] as string | undefined;
    const geoIds = req.query['geoIds'] ? String(req.query['geoIds']).split(',') : undefined;

    if (!customerId || !seedKeywords.length) {
      res.status(400).json({ error: { code: 'MISSING_PARAM', message: 'customerId and keywords are required' } });
      return;
    }

    const opts = getOpts(req);
    const { ideas, requestId } = await generateKeywordIdeas(
      { customerId, seedKeywords, url, languageId, geoTargetIds: geoIds },
      opts
    );

    await logApiCall({
      userId: user._id,
      customerId,
      actionType: 'KEYWORD_IDEAS',
      service: 'KeywordPlanIdeaService',
      method: 'GenerateKeywordIdeas',
      requestSummary: JSON.stringify({ seedKeywords, url }),
      responseStatus: 200,
      googleRequestId: requestId,
    });

    res.json({ ideas, testMode: env.GOOGLE_ADS_TEST_MODE });
  } catch (err) {
    next(err);
  }
});

router.post('/keyword-planning/plan', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = getUser(req);
    const payload = req.body as Parameters<typeof createKeywordPlan>[0];

    const opts = getOpts(req);
    const result = await createKeywordPlan(payload, opts);

    await logApiCall({
      userId: user._id,
      customerId: payload.customerId,
      actionType: 'CREATE_KEYWORD_PLAN',
      service: 'KeywordPlanService',
      method: 'MutateKeywordPlans',
      requestSummary: JSON.stringify({ planName: payload.planName }),
      responseStatus: 200,
      googleRequestId: result.requestId,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

function getDefaultStartDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().split('T')[0] ?? '';
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0] ?? '';
}

export default router;

