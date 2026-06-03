import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from '../src/config/env';
import ApiLog from '../src/models/ApiLog';
import AccountRecord from '../src/models/AccountRecord';
import CampaignDraft from '../src/models/CampaignDraft';

const DEMO_USER_ID = new mongoose.Types.ObjectId('000000000000000000000001');
const DEMO_CUSTOMER_ID = '1234567890';

async function seed(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  console.log('[seed] Connected to MongoDB');

  await ApiLog.deleteMany({ userId: DEMO_USER_ID });
  await AccountRecord.deleteMany({ userId: DEMO_USER_ID });
  await CampaignDraft.deleteMany({ userId: DEMO_USER_ID });

  await AccountRecord.create({
    userId: DEMO_USER_ID,
    customerId: DEMO_CUSTOMER_ID,
    managerCustomerId: '9876543210',
    name: 'Demo Test Account',
    currency: 'USD',
    timezone: 'America/New_York',
    isTest: true,
  });

  const demoLogs = [
    { actionType: 'LIST_ACCOUNTS', service: 'CustomerService', method: 'ListAccessibleCustomers' },
    { actionType: 'LIST_CAMPAIGNS', service: 'CampaignService', method: 'SearchCampaigns' },
    { actionType: 'RUN_REPORT', service: 'GoogleAdsService', method: 'Search' },
    { actionType: 'KEYWORD_IDEAS', service: 'KeywordPlanIdeaService', method: 'GenerateKeywordIdeas' },
  ];

  for (const log of demoLogs) {
    await ApiLog.create({
      userId: DEMO_USER_ID,
      customerId: DEMO_CUSTOMER_ID,
      actionType: log.actionType,
      service: log.service,
      method: log.method,
      requestSummary: `Demo seed: ${log.method}`,
      responseStatus: 200,
      responseMessage: 'Demo data — not a real API call',
    });
  }

  await CampaignDraft.create({
    userId: DEMO_USER_ID,
    customerId: DEMO_CUSTOMER_ID,
    draftPayload: {
      campaignName: 'Demo Search Campaign',
      budgetName: 'Demo Budget',
      budgetAmountMicros: 5000000,
      startDate: '2025-01-01',
      adGroupName: 'Demo Ad Group',
      adGroupCpcBidMicros: 1000000,
      keywords: [{ text: 'google ads management', matchType: 'EXACT' }],
      headlines: ['AdsFlow - Manage Google Ads', 'Powerful Ads Dashboard', 'Try AdsFlow Free'],
      descriptions: ['Manage campaigns, keywords, and reports.', 'Google Ads API demo for review.'],
      finalUrl: 'https://neaksina.site',
    },
    status: 'draft',
  });

  console.log('[seed] Demo data inserted. NOTE: These are not real Google Ads API calls.');
  await mongoose.disconnect();
}

seed().catch(console.error);
