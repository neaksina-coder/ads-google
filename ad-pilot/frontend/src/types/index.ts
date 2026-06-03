export interface User {
  id: string;
  email: string;
  googleId: string;
}

export interface GoogleAdsConfig {
  _id: string;
  userId: string;
  managerCustomerId: string;
  testCustomerId?: string;
  developerTokenStatus: 'test' | 'explorer' | 'basic' | 'standard';
  testModeEnabled: boolean;
  createdAt: string;
}

export interface CustomerInfo {
  id: string;
  descriptiveName: string;
  currencyCode: string;
  timeZone: string;
  status: string;
  manager: boolean;
  testAccount: boolean;
  resourceName: string;
  parentMccId?: string;
}

export interface AccountRecord {
  _id: string;
  customerId: string;
  managerCustomerId: string;
  name: string;
  currency: string;
  timezone: string;
  isTest: boolean;
  createdAt: string;
}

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

export interface CampaignRecord {
  _id: string;
  userId: string;
  userEmail: string;
  customerId: string;
  campaignId: string;
  resourceName: string;
  campaignName: string;
  status: string;
  googleAdsStatus?: string;
  isDeleted?: boolean;
  startDate?: string;
  endDate?: string;
  advertisingChannelType: string;
  budgetResourceName: string;
  budgetAmountMicros?: number;
  bidStrategyType?: string;
  targetCpcMicros?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiLog {
  _id: string;
  userId: string;
  customerId: string;
  actionType: string;
  service: string;
  method: string;
  requestSummary: string;
  responseStatus: number;
  responseMessage: string;
  googleRequestId?: string;
  createdAt: string;
}

export type AuditLogStatus = 'SUCCESS' | 'FAILED';
export type AuditLogMode = 'TEST' | 'PRODUCTION';

export interface AuditLog {
  _id: string;
  userEmail?: string;
  action: 'CREATE_CUSTOMER_CLIENT' | string;
  apiMethod: string;
  mode: AuditLogMode;
  loginCustomerId: string;
  managerCustomerId: string;
  requestPayload?: Record<string, unknown>;
  responsePayload?: Record<string, unknown>;
  createdCustomerId?: string;
  resourceName?: string;
  status: AuditLogStatus;
  errorCode?: string;
  errorMessage?: string;
  createdAt: string;
}

export type ErrorCode =
  | 'TEST_MODE_MANAGER_ONLY'
  | 'TEST_MODE_ONLY'
  | 'CONFIRMATION_REQUIRED'
  | 'INVALID_DATE'
  | 'INVALID_RESOURCE_NAME'
  | 'DEVELOPER_TOKEN_DENIED'
  | 'PERMISSION_DENIED'
  | 'INVALID_CURRENCY'
  | 'INVALID_TIMEZONE'
  | 'INVALID_URL'
  | 'GOOGLE_ADS_API_ERROR'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'INVALID_ACCOUNT_NAME'
  | 'CONFIG_MISSING'
  | 'MISSING_PARAM'
  | 'INVALID_BUDGET';

export interface ApiError {
  success: false;
  code: ErrorCode | string;
  message: string;
  technicalDetails?: Record<string, unknown>;
  suggestion?: string;
}

export interface CreateAccountResponse {
  success: true;
  message: string;
  customerId: string;
  resourceName: string;
  apiMethod: string;
  mode: AuditLogMode;
}

export interface CreateAccountRequest {
  loginCustomerId?: string;
  accountName: string;
  currencyCode: string;
  timeZone: string;
}

export interface KeywordIdea {
  text: string;
  avgMonthlySearches: string;
  competition: string;
  lowTopOfPageBidMicros?: string;
  highTopOfPageBidMicros?: string;
}

export interface ReportRow {
  [key: string]: unknown;
}
