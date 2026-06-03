import { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, XCircle, ShieldAlert, Lock, WifiOff, DollarSign, Globe, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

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

interface ErrorDetails {
  code?: ErrorCode | string;
  message: string;
  technicalDetails?: Record<string, unknown>;
  suggestion?: string;
}

interface ErrorAlertProps {
  error?: ErrorDetails | null;
  message?: string;
  code?: ErrorCode | string;
  technicalDetails?: Record<string, unknown>;
  onDismiss?: () => void;
  className?: string;
}

const errorCodeConfig: Record<string, { icon: typeof AlertCircle; color: string; title: string }> = {
  TEST_MODE_MANAGER_ONLY: { icon: ShieldAlert, color: 'text-amber-600', title: 'Test Mode Restriction' },
  TEST_MODE_ONLY: { icon: ShieldAlert, color: 'text-amber-600', title: 'Test Mode Restriction' },
  CONFIRMATION_REQUIRED: { icon: AlertCircle, color: 'text-orange-600', title: 'Confirmation Required' },
  INVALID_DATE: { icon: AlertCircle, color: 'text-orange-600', title: 'Invalid Date Format' },
  INVALID_RESOURCE_NAME: { icon: AlertCircle, color: 'text-orange-600', title: 'Invalid Resource Name' },
  DEVELOPER_TOKEN_DENIED: { icon: Lock, color: 'text-red-600', title: 'Developer Token Access Denied' },
  PERMISSION_DENIED: { icon: Lock, color: 'text-red-600', title: 'Permission Denied' },
  INVALID_CURRENCY: { icon: DollarSign, color: 'text-orange-600', title: 'Invalid Currency Code' },
  INVALID_TIMEZONE: { icon: Globe, color: 'text-orange-600', title: 'Invalid Timezone' },
  INVALID_URL: { icon: Globe, color: 'text-orange-600', title: 'Invalid URL' },
  GOOGLE_ADS_API_ERROR: { icon: AlertCircle, color: 'text-red-600', title: 'Google Ads API Error' },
  NETWORK_ERROR: { icon: WifiOff, color: 'text-red-600', title: 'Network Connection Error' },
  SERVER_ERROR: { icon: AlertCircle, color: 'text-red-600', title: 'Server Error' },
  INVALID_ACCOUNT_NAME: { icon: AlertCircle, color: 'text-orange-600', title: 'Invalid Account Name' },
  CONFIG_MISSING: { icon: AlertCircle, color: 'text-orange-600', title: 'Configuration Required' },
  MISSING_PARAM: { icon: AlertCircle, color: 'text-orange-600', title: 'Missing Required Field' },
  INVALID_BUDGET: { icon: DollarSign, color: 'text-orange-600', title: 'Invalid Budget Amount' },
};

function getErrorConfig(code?: string) {
  if (!code) return { icon: AlertCircle, color: 'text-red-600', title: 'Error' };
  return errorCodeConfig[code] || { icon: AlertCircle, color: 'text-red-600', title: 'Error' };
}

function getFriendlyMessage(code?: string, originalMessage?: string): string {
  const friendlyMessages: Record<string, string> = {
    TEST_MODE_MANAGER_ONLY: 'Only approved test manager customer IDs are allowed in TEST MODE. This ensures we only create test accounts during the developer token review process.',
    TEST_MODE_ONLY: 'Only approved test customer and manager accounts can be modified in TEST MODE.',
    CONFIRMATION_REQUIRED: 'Please confirm this action in the UI before sending the request.',
    INVALID_DATE: 'Please use date format YYYY-MM-DD for start and end dates.',
    INVALID_RESOURCE_NAME: 'The campaign resource name must match the selected customer ID.',
    DEVELOPER_TOKEN_DENIED: 'Your developer token does not have access to perform this action. Please check your developer token status in Google Ads API Center.',
    PERMISSION_DENIED: 'You do not have permission to create accounts with the provided manager customer ID. Please verify your OAuth scopes and account access.',
    INVALID_CURRENCY: 'The selected currency code is not valid. Please choose from the supported currency options.',
    INVALID_TIMEZONE: 'The selected timezone is not valid. Please choose from the supported timezone options.',
    INVALID_URL: 'Please provide a complete URL with host, for example https://example.com.',
    GOOGLE_ADS_API_ERROR: 'An error occurred while calling the Google Ads API. This may be temporary. Please try again or contact support if the issue persists.',
    NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection and try again.',
    SERVER_ERROR: 'An internal server error occurred. Our team has been notified. Please try again later.',
    INVALID_ACCOUNT_NAME: 'Please provide a valid account name. The name should be descriptive and between 1-255 characters.',
    CONFIG_MISSING: 'Google Ads configuration is missing. Please configure your Google Ads settings first.',
    MISSING_PARAM: 'Required information is missing. Please fill in all required fields.',
    INVALID_BUDGET: 'Please enter a valid positive budget amount.',
  };

  return friendlyMessages[code || ''] || originalMessage || 'An unexpected error occurred. Please try again.';
}

export function ErrorAlert({
  error,
  message: legacyMessage,
  code: legacyCode,
  technicalDetails: legacyTechnicalDetails,
  onDismiss,
  className,
}: ErrorAlertProps) {
  const [showTechnical, setShowTechnical] = useState(false);

  // Support both new error object prop and legacy individual props
  const errorCode = error?.code || legacyCode;
  const errorMessage = error?.message || legacyMessage || '';
  const techDetails = error?.technicalDetails || legacyTechnicalDetails;
  const suggestion = error?.suggestion;

  const config = getErrorConfig(errorCode);
  const Icon = config.icon;
  const friendlyMessage = getFriendlyMessage(errorCode, errorMessage);

  return (
    <div
      className={cn(
        'rounded-xl border border-red-200 bg-red-50/80 p-5',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-red-100 shrink-0', config.color)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={cn('font-semibold', config.color)}>
            {config.title}
          </h4>
          {errorCode && (
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              Error Code: {errorCode}
            </p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <XCircle className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Friendly Message */}
      <div className="mt-3 pl-14">
        <p className="text-sm text-slate-700 leading-relaxed">
          {friendlyMessage}
        </p>

        {/* Suggestion */}
        {suggestion && (
          <div className="mt-3 flex items-start gap-2 text-sm text-slate-600 bg-white/60 border border-slate-200 rounded-lg px-3 py-2">
            <Clock className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            <span>{suggestion}</span>
          </div>
        )}

        {/* Technical Details Toggle */}
        {techDetails && Object.keys(techDetails).length > 0 && (
          <div className="mt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTechnical(!showTechnical)}
              className="text-xs text-slate-500 hover:text-slate-700 -ml-2"
            >
              {showTechnical ? (
                <>
                  <ChevronUp className="h-3 w-3 mr-1" />
                  Hide technical details
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3 mr-1" />
                  Show technical details
                </>
              )}
            </Button>

            {showTechnical && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-900 p-3 overflow-x-auto">
                <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">
                  {JSON.stringify(techDetails, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Simple error alert for non-critical errors
export function SimpleErrorAlert({ message, className }: { message: string; className?: string }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-destructive', className)}>
      <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
