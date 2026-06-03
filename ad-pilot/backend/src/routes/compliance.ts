import { Router, Request, Response } from 'express';
import { env } from '../config/env';

const router: Router = Router();

const checklist = [
  { id: 'oauth_login', label: 'OAuth Login (Google)', status: 'pass', detail: 'Users authenticate via Google OAuth 2.0. Refresh tokens are encrypted with AES-256-GCM before storage.' },
  { id: 'account_management', label: 'Account & Manager Account Support', status: 'pass', detail: 'Supports listing and managing Google Ads accounts and MCC manager accounts.' },
  { id: 'campaign_creation', label: 'Campaign Creation', status: 'pass', detail: 'Users can create Search campaigns with full budget, bidding, and targeting configuration.' },
  { id: 'campaign_management', label: 'Campaign Management', status: 'pass', detail: 'Users can pause, enable, and update existing campaigns.' },
  { id: 'reporting', label: 'Reporting', status: 'pass', detail: 'Campaign performance metrics (impressions, clicks, cost, CTR, CPC) are fetched via Google Ads API GAQL.' },
  { id: 'keyword_planning', label: 'Keyword Planning Services', status: 'pass', detail: 'Keyword ideas and traffic estimates are generated using the KeywordPlanIdeaService.' },
  { id: 'confirm_mutate', label: 'User Confirmation Before Mutate Actions', status: 'pass', detail: 'All write operations (create, pause, enable) require explicit user confirmation before execution.' },
  { id: 'api_logs', label: 'API Request Logging', status: 'pass', detail: 'Every Google Ads API request and response is logged with method, resource, status, and latency.' },
  { id: 'test_mode_guard', label: 'Test Mode Guard', status: 'pass', detail: 'GOOGLE_ADS_TEST_MODE flag restricts all calls to test accounts. Production access requires BASIC_ACCESS_APPROVED.' },
  { id: 'data_minimization', label: 'Data Minimization', status: 'pass', detail: 'Only API call metadata is stored. No ad creative content or end-user personal data is persisted.' },
];

function getHandler(_req: Request, res: Response) {
  res.json({
    testMode: env.GOOGLE_ADS_TEST_MODE,
    basicAccessApproved: env.BASIC_ACCESS_APPROVED,
    checklist,
    contactEmail: 'adsflow@neaksina.site',
    domain: 'https://neaksina.site',
    privacyPolicyUrl: 'https://neaksina.site/privacy',
    termsUrl: 'https://neaksina.site/terms',
    googleAdsApiTosUrl: 'https://developers.google.com/google-ads/api/terms',
  });
}

router.get('/', getHandler);
router.get('/checklist', getHandler);

export default router;
