import { adsPost, AdsRequestOptions } from './client';
import { assertTestModeAllowed } from './testModeGuard';

export interface CampaignRow {
  id: string;
  name: string;
  status: string;
  advertisingChannelType: string;
  startDate: string;
  endDate: string;
  biddingStrategyType: string;
  budgetAmountMicros: string;
  budgetName: string;
}

export async function listCampaigns(
  customerId: string,
  opts: AdsRequestOptions
): Promise<CampaignRow[]> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');

  const body = {
    query: `SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type, campaign.start_date, campaign.end_date, campaign.bidding_strategy_type, campaign_budget.amount_micros, campaign_budget.name FROM campaign ORDER BY campaign.id DESC LIMIT 100`,
  };

  const res = await adsPost<{
    results: Array<{
      campaign: Record<string, string>;
      campaignBudget: Record<string, string>;
    }>;
  }>(`customers/${clean}/googleAds:search`, opts, body);

  return (res.data.results ?? []).map((row) => ({
    id: row.campaign?.['id'] ?? '',
    name: row.campaign?.['name'] ?? '',
    status: row.campaign?.['status'] ?? '',
    advertisingChannelType: row.campaign?.['advertisingChannelType'] ?? '',
    startDate: row.campaign?.['startDate'] ?? '',
    endDate: row.campaign?.['endDate'] ?? '',
    biddingStrategyType: row.campaign?.['biddingStrategyType'] ?? '',
    budgetAmountMicros: row.campaignBudget?.['amountMicros'] ?? '0',
    budgetName: row.campaignBudget?.['name'] ?? '',
  }));
}

export interface CreateCampaignPayload {
  customerId: string;
  campaignName: string;
  budgetName: string;
  budgetAmountMicros: number;
  startDate: string;
  endDate?: string;
  geoTargetCountryCodes?: string[];
  languageId?: string;
  adGroupName: string;
  adGroupCpcBidMicros: number;
  keywords: Array<{ text: string; matchType: 'EXACT' | 'PHRASE' | 'BROAD' }>;
  headlines: string[];
  descriptions: string[];
  finalUrl: string;
}

export async function createCampaign(
  payload: CreateCampaignPayload,
  opts: AdsRequestOptions
): Promise<{ campaignResourceName: string; budgetResourceName: string; requestId?: string }> {
  assertTestModeAllowed(payload.customerId);
  const clean = payload.customerId.replace(/-/g, '');

  const operations: unknown[] = [
    {
      create: {
        name: payload.budgetName,
        amountMicros: payload.budgetAmountMicros.toString(),
        deliveryMethod: 'STANDARD',
      },
      temporaryResourceName: `customers/${clean}/campaignBudgets/-1`,
    },
    {
      create: {
        name: payload.campaignName,
        status: 'PAUSED',
        advertisingChannelType: 'SEARCH',
        campaignBudget: `customers/${clean}/campaignBudgets/-1`,
        manualCpc: { enhancedCpcEnabled: false },
        startDate: payload.startDate,
        ...(payload.endDate ? { endDate: payload.endDate } : {}),
        networkSettings: {
          targetGoogleSearch: true,
          targetSearchNetwork: false,
          targetContentNetwork: false,
        },
      },
      temporaryResourceName: `customers/${clean}/campaigns/-2`,
    },
    {
      create: {
        name: payload.adGroupName,
        campaign: `customers/${clean}/campaigns/-2`,
        status: 'ENABLED',
        type: 'SEARCH_STANDARD',
        cpcBidMicros: payload.adGroupCpcBidMicros.toString(),
      },
      temporaryResourceName: `customers/${clean}/adGroups/-3`,
    },
    ...payload.keywords.map((kw, i) => ({
      create: {
        adGroup: `customers/${clean}/adGroups/-3`,
        status: 'ENABLED',
        keyword: { text: kw.text, matchType: kw.matchType },
      },
      temporaryResourceName: `customers/${clean}/adGroupCriteria/-${4 + i}`,
    })),
    {
      create: {
        adGroup: `customers/${clean}/adGroups/-3`,
        status: 'PAUSED',
        responsiveSearchAd: {
          headlines: payload.headlines.map((h) => ({ text: h })),
          descriptions: payload.descriptions.map((d) => ({ text: d })),
          finalUrls: [payload.finalUrl],
        },
      },
    },
  ];

  const res = await adsPost<{ partialFailureError?: unknown; results?: Array<{ resourceName: string }> }>(
    `customers/${clean}/googleAds:mutate`,
    opts,
    { mutateOperations: operations }
  );

  const campaignResourceName = res.data.results?.find((r) =>
    r.resourceName.includes('/campaigns/')
  )?.resourceName ?? '';

  const budgetResourceName = res.data.results?.find((r) =>
    r.resourceName.includes('/campaignBudgets/')
  )?.resourceName ?? '';

  return { campaignResourceName, budgetResourceName, requestId: res.requestId };
}

export async function mutateCampaignStatus(
  customerId: string,
  campaignId: string,
  status: 'ENABLED' | 'PAUSED',
  opts: AdsRequestOptions
): Promise<{ requestId?: string }> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');

  const res = await adsPost<unknown>(
    `customers/${clean}/campaigns:mutate`,
    opts,
    {
      operations: [
        {
          updateMask: 'status',
          update: {
            resourceName: `customers/${clean}/campaigns/${campaignId}`,
            status,
          },
        },
      ],
    }
  );

  return { requestId: res.requestId };
}

export interface UpdateCampaignFieldsInput {
  customerId: string;
  campaignId: string;
  resourceName: string;
  campaignName?: string;
  status?: 'ENABLED' | 'PAUSED';
  startDateTime?: string;
  endDateTime?: string;
  targetCpcMicros?: number;
}

export async function mutateCampaign(
  payload: UpdateCampaignFieldsInput,
  opts: AdsRequestOptions
): Promise<{ requestId?: string }> {
  assertTestModeAllowed(payload.customerId);
  const clean = payload.customerId.replace(/-/g, '');

  const updateMask: string[] = [];
  const update: Record<string, unknown> = {
    resourceName: payload.resourceName || `customers/${clean}/campaigns/${payload.campaignId}`,
  };

  if (payload.campaignName) {
    update.name = payload.campaignName;
    updateMask.push('name');
  }
  if (payload.status) {
    update.status = payload.status;
    updateMask.push('status');
  }
  if (payload.startDateTime) {
    update.startDateTime = payload.startDateTime;
    updateMask.push('startDateTime');
  }
  if (payload.endDateTime) {
    update.endDateTime = payload.endDateTime;
    updateMask.push('endDateTime');
  }
  if (Number.isFinite(payload.targetCpcMicros) && Number(payload.targetCpcMicros) > 0) {
    update.targetCpc = { targetCpcMicros: Number(payload.targetCpcMicros) };
    updateMask.push('targetCpc.targetCpcMicros');
  }

  if (!updateMask.length) {
    return {};
  }

  const res = await adsPost<unknown>(
    `customers/${clean}/campaigns:mutate`,
    opts,
    {
      operations: [
        {
          updateMask: updateMask.join(','),
          update,
        },
      ],
    }
  );

  return { requestId: res.requestId };
}

export async function removeCampaign(
  customerId: string,
  resourceName: string,
  opts: AdsRequestOptions
): Promise<{ requestId?: string }> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');

  const res = await adsPost<unknown>(
    `customers/${clean}/campaigns:mutate`,
    opts,
    {
      operations: [
        {
          remove: resourceName,
        },
      ],
    }
  );

  return { requestId: res.requestId };
}

// Demand Gen Video Campaign Interfaces and Functions
export interface CreateDemandGenCampaignPayload {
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
  logoAssetName: string;
  logoImageBase64: string;
  finalUrl: string;
  youtubeVideoId: string;
  youtubeVideoTitle: string;
}

function toGoogleAdsDateTime(value: string | undefined, type: 'start' | 'end'): string {
  if (!value) return '';
  const trimmed = value.trim();

  // yyyy-MM-dd
  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dateOnly) {
    const datePart = dateOnly[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  // yyyy-MM-dd HH:mm:ss
  const withSpace = trimmed.match(/^(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}$/);
  if (withSpace) {
    const datePart = withSpace[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  // yyyy-MM-ddTHH:mm or yyyy-MM-ddTHH:mm:ss
  const isoLike = trimmed.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/);
  if (isoLike) {
    const datePart = isoLike[1] ?? '';
    return `${datePart} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
  }

  return trimmed;
}

export interface DemandGenCampaignResult {
  budgetResourceName: string;
  campaignResourceName: string;
  adGroupResourceName: string;
  logoAssetResourceName: string;
  videoAssetResourceName: string;
  adResourceName: string;
  requestId?: string;
}

export async function createDemandGenCampaign(
  payload: CreateDemandGenCampaignPayload,
  opts: AdsRequestOptions
): Promise<DemandGenCampaignResult> {
  assertTestModeAllowed(payload.customerId);
  const clean = payload.customerId.replace(/-/g, '');
  const startDateTime = toGoogleAdsDateTime(payload.startDate, 'start');
  const endDateTime = payload.endDate ? toGoogleAdsDateTime(payload.endDate, 'end') : undefined;

  console.log('[DemandGen] Step 1: Create Budget', {
    customerId: payload.customerId,
    loginCustomerId: opts.loginCustomerId,
    name: `${payload.campaignName} Budget`,
    deliveryMethod: 'STANDARD',
    amountMicros: payload.budgetAmountMicros,
    explicitlyShared: false,
  });
  // Step 1: Create Campaign Budget
  const budgetRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/campaignBudgets:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            name: `${payload.campaignName} Budget`,
            deliveryMethod: 'STANDARD',
            amountMicros: payload.budgetAmountMicros,
            explicitlyShared: false,
          },
        },
      ],
    }
  );
  const budgetResourceName = budgetRes.data.results?.[0]?.resourceName ?? '';
  if (!budgetResourceName) { console.error('[DemandGen] Step 1 FAILED', budgetRes.data); throw new Error('Failed to create campaign budget'); }
  console.log('[DemandGen] Step 1 OK', budgetResourceName);

  console.log('[DemandGen] Step 2: Create Campaign', {
    advertisingChannelType: 'DEMAND_GEN',
    name: payload.campaignName,
    campaignBudget: budgetResourceName,
    startDateTime,
    endDateTime: endDateTime ?? '(no end date)',
    status: 'PAUSED',
    targetCpcMicros: payload.targetCpcMicros ?? 10_000_000,
  });
  // Step 2: Create Campaign
  const campaignRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/campaigns:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            advertisingChannelType: 'DEMAND_GEN',
            name: payload.campaignName,
            campaignBudget: budgetResourceName,
            startDateTime,
            ...(endDateTime ? { endDateTime } : {}),
            status: 'PAUSED',
            targetCpc: {
              targetCpcMicros: payload.targetCpcMicros ?? 10_000_000,
            },
            containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING"
          },
        },
      ],
    }
  );
  const campaignResourceName = campaignRes.data.results?.[0]?.resourceName ?? '';
  if (!campaignResourceName) { console.error('[DemandGen] Step 2 FAILED', campaignRes.data); throw new Error('Failed to create campaign'); }
  console.log('[DemandGen] Step 2 OK', campaignResourceName);

  console.log('[DemandGen] Step 3: Create Ad Group', {
    campaign: campaignResourceName,
    name: payload.adGroupName,
    status: 'PAUSED',
  });
  // Step 3: Create Ad Group
  const adGroupRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/adGroups:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            campaign: campaignResourceName,
            name: payload.adGroupName,
            status: 'PAUSED',
          },
        },
      ],
    }
  );
  const adGroupResourceName = adGroupRes.data.results?.[0]?.resourceName ?? '';
  if (!adGroupResourceName) { console.error('[DemandGen] Step 3 FAILED', adGroupRes.data); throw new Error('Failed to create ad group'); }
  console.log('[DemandGen] Step 3 OK', adGroupResourceName);

  console.log('[DemandGen] Step 4: Create Logo Asset', {
    name: payload.logoAssetName,
    base64Length: payload.logoImageBase64.length,
  });
  // Step 4: Create Image Asset (Logo)
  const assetRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/assets:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            name: payload.logoAssetName,
            imageAsset: {
              data: payload.logoImageBase64,
            },
          },
        },
      ],
    }
  );
  const logoAssetResourceName = assetRes.data.results?.[0]?.resourceName ?? '';
  if (!logoAssetResourceName) { console.error('[DemandGen] Step 4 FAILED', assetRes.data); throw new Error('Failed to create logo asset'); }
  console.log('[DemandGen] Step 4 OK', logoAssetResourceName);

  console.log('[DemandGen] Step 5: Create Video Asset', {
    youtubeVideoId: payload.youtubeVideoId,
    youtubeVideoTitle: payload.youtubeVideoTitle,
  });
  // Step 5: Create YouTube Video Asset
  const videoAssetRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/assets:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            youtubeVideoAsset: {
              youtubeVideoId: payload.youtubeVideoId,
              youtubeVideoTitle: payload.youtubeVideoTitle,
            },
          },
        },
      ],
    }
  );
  const videoAssetResourceName = videoAssetRes.data.results?.[0]?.resourceName ?? '';
  if (!videoAssetResourceName) { console.error('[DemandGen] Step 5 FAILED', videoAssetRes.data); throw new Error('Failed to create video asset'); }
  console.log('[DemandGen] Step 5 OK', videoAssetResourceName);

  console.log('[DemandGen] Step 6: Create Ad', {
    adGroup: adGroupResourceName,
    adName: `${payload.campaignName} Ad`,
    finalUrl: payload.finalUrl,
    businessName: payload.businessName,
    headlines: payload.headlines,
    longHeadlines: payload.longHeadlines,
    descriptions: payload.descriptions,
    videoAsset: videoAssetResourceName,
    logoAsset: logoAssetResourceName,
  });
  // Step 6: Create Demand Gen Video Ad
  const adRes = await adsPost<{
    results?: Array<{ resourceName: string }>;
  }>(
    `customers/${clean}/adGroupAds:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            adGroup: adGroupResourceName,
            status: 'PAUSED',
            ad: {
              name: `${payload.campaignName} Ad`,
              finalUrls: [payload.finalUrl],
              demandGenVideoResponsiveAd: {
                headlines: payload.headlines.map((h) => ({ text: h })),
                longHeadlines: payload.longHeadlines.map((h) => ({ text: h })),
                descriptions: payload.descriptions.map((d) => ({ text: d })),
                videos: [{ asset: videoAssetResourceName }],
                logoImages: [{ asset: logoAssetResourceName }],
                businessName: { text: payload.businessName },
              },
            },
          },
        },
      ],
    }
  );
  const adResourceName = adRes.data.results?.[0]?.resourceName ?? '';
  if (!adResourceName) { console.error('[DemandGen] Step 6 FAILED', adRes.data); throw new Error('Failed to create ad'); }
  console.log('[DemandGen] Step 6 OK', adResourceName);

  return {
    budgetResourceName,
    campaignResourceName,
    adGroupResourceName,
    logoAssetResourceName,
    videoAssetResourceName,
    adResourceName,
    requestId: adRes.requestId,
  };
}

export async function mutateCampaignBudget(
  customerId: string,
  budgetId: string,
  amountMicros: number,
  budgetName: string | undefined,
  opts: AdsRequestOptions
): Promise<{ requestId?: string }> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');
  const updateMask: string[] = ['amountMicros'];
  const update: Record<string, string> = {
    resourceName: `customers/${clean}/campaignBudgets/${budgetId}`,
    amountMicros: amountMicros.toString(),
  };

  if (budgetName?.trim()) {
    update.name = budgetName.trim();
    updateMask.push('name');
  }

  const res = await adsPost<unknown>(
    `customers/${clean}/campaignBudgets:mutate`,
    opts,
    {
      operations: [
        {
          updateMask: updateMask.join(','),
          update,
        },
      ],
    }
  );

  return { requestId: res.requestId };
}
