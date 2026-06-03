import { Router, Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { requireAuth } from '../middleware/requireAuth';
import { IUser } from '../models/User';
import CampaignRecord from '../models/CampaignRecord';
import ApiAuditLog from '../models/ApiAuditLog';
import { env } from '../config/env';

const router: Router = Router();
router.use(requireAuth);

function getUser(req: Request): IUser & { _id: Types.ObjectId } {
  return req.user as IUser & { _id: Types.ObjectId };
}

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  const user = getUser(req);
  const customerId = String(req.query['customerId'] ?? '').trim();
  const search = String(req.query['search'] ?? '').trim();
  const status = String(req.query['status'] ?? '').trim();

  try {
    const filter: Record<string, unknown> = {
      userId: user._id,
      isDeleted: { $ne: true },
    };

    if (customerId) {
      filter.customerId = customerId.replace(/-/g, '');
    }
    if (status) {
      filter.status = status.toUpperCase();
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { campaignName: rx },
        { campaignId: rx },
        { resourceName: rx },
      ];
    }

    const campaigns = await CampaignRecord.find(filter).sort({ updatedAt: -1 }).lean();

    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'LIST_CAMPAIGN_RECORDS',
      apiMethod: 'CampaignRecordService.List',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId: 'N/A',
      managerCustomerId: 'N/A',
      requestPayload: { customerId, search, status },
      responsePayload: { count: campaigns.length },
      status: 'SUCCESS',
    });

    res.json({ success: true, campaigns });
  } catch (err: any) {
    await ApiAuditLog.create({
      userId: user._id,
      userEmail: (user as any).email ?? '',
      action: 'LIST_CAMPAIGN_RECORDS',
      apiMethod: 'CampaignRecordService.List',
      mode: env.GOOGLE_ADS_TEST_MODE ? 'TEST' : 'PRODUCTION',
      loginCustomerId: 'N/A',
      managerCustomerId: 'N/A',
      requestPayload: { customerId, search, status },
      status: 'FAILED',
      errorCode: err?.code ?? 'CAMPAIGN_RECORDS_LIST_FAILED',
      errorMessage: err?.message ?? 'Failed to list campaign records',
    }).catch(() => undefined);
    next(err);
  }
});

export default router;
