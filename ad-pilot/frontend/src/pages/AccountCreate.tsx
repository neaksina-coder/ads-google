import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  GoogleAdsConfig,
  AccountRecord,
  CustomerInfo,
  AuditLog,
  CreateAccountResponse,
  ApiError,
} from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FormField } from '@/components/shared/FormSection';
import { ApiUsageInfoCard } from '@/components/shared/ApiUsageInfoCard';
import { ConfirmCreateAccountModal } from '@/components/shared/ConfirmCreateAccountModal';
import { AuditLogsTable } from '@/components/shared/AuditLogsTable';
import { SuccessAccountCard } from '@/components/shared/SuccessAccountCard';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { TestModeBanner } from '@/components/shared/TestModeBanner';
import { PlusCircle, Building2, Shield, Sparkles } from 'lucide-react';

const CURRENCIES = [
  'AED', 'ARS', 'AUD', 'BDT', 'BHD', 'BRL', 'CAD', 'CHF', 'CLP', 'CNY', 'COP', 'CZK',
  'DKK', 'DZD', 'EGP', 'EUR', 'GBP', 'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'JPY', 'KES',
  'KRW', 'KWD', 'MXN', 'MYR', 'NGN', 'NOK', 'NZD', 'OMR', 'PEN', 'PHP', 'PKR', 'PLN',
  'QAR', 'RON', 'RUB', 'SAR', 'SEK', 'SGD', 'THB', 'TRY', 'TWD', 'USD', 'VEF', 'VND',
  'ZAR',
];

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Anchorage', 'America/Honolulu', 'America/Phoenix', 'America/Toronto',
  'America/Vancouver', 'America/Mexico_City', 'America/Sao_Paulo', 'America/Buenos_Aires',
  'America/Bogota', 'America/Lima', 'America/Santiago',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome',
  'Europe/Amsterdam', 'Europe/Brussels', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Stockholm',
  'Europe/Oslo', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Dublin', 'Europe/Lisbon',
  'Europe/Prague', 'Europe/Warsaw', 'Europe/Budapest', 'Europe/Bucharest', 'Europe/Sofia',
  'Europe/Athens', 'Europe/Istanbul', 'Europe/Moscow', 'Europe/Kiev',
  'Asia/Tokyo', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Beijing', 'Asia/Hong_Kong',
  'Asia/Singapore', 'Asia/Bangkok', 'Asia/Phnom_Penh', 'Asia/Ho_Chi_Minh', 'Asia/Jakarta',
  'Asia/Kuala_Lumpur', 'Asia/Manila', 'Asia/Taipei', 'Asia/Mumbai', 'Asia/Kolkata',
  'Asia/Delhi', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Colombo', 'Asia/Kathmandu',
  'Asia/Dubai', 'Asia/Muscat', 'Asia/Qatar', 'Asia/Kuwait', 'Asia/Riyadh',
  'Asia/Jerusalem', 'Asia/Baghdad', 'Asia/Tehran',
  'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth',
  'Australia/Adelaide', 'Australia/Darwin', 'Australia/Hobart',
  'Pacific/Auckland', 'Pacific/Fiji', 'Pacific/Guam', 'Pacific/Honolulu',
  'Africa/Johannesburg', 'Africa/Cairo', 'Africa/Lagos', 'Africa/Nairobi',
  'Atlantic/Reykjavik',
];

const TEST_MANAGER_CUSTOMER_ID = '815-623-9884';

export function AccountCreate() {
  const qc = useQueryClient();

  const [accountName, setAccountName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState('Asia/Phnom_Penh');
  const [loginCustomerId, setLoginCustomerId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<{ customerId: string; resourceName: string } | null>(null);
  const [dismissedError, setDismissedError] = useState(false);


  const { data: config } = useQuery<GoogleAdsConfig | null>({
    queryKey: ['ads-config'],
    queryFn: async () => (await api.get('/google-ads/config')).data,
  });

  const { data: accountRecords = [] } = useQuery<AccountRecord[]>({
    queryKey: ['account-records'],
    queryFn: async () => (await api.get('/google-ads/accounts/records')).data,
  });

  const { data: liveAccounts } = useQuery<{ accounts: CustomerInfo[] }>({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get('/google-ads/accounts')).data,
  });

  const { data: auditLogsData, isLoading: logsLoading } = useQuery<{ logs: AuditLog[] }>({
    queryKey: ['audit-logs', 'CREATE_CUSTOMER_CLIENT'],
    queryFn: async () => (await api.get('/google-ads/audit-logs?action=CREATE_CUSTOMER_CLIENT&limit=10')).data,
  });

  const managerAccounts = (liveAccounts?.accounts ?? []).filter((a) => a.manager);

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<CreateAccountResponse | ApiError>('/google-ads/accounts/create-test-client', {
        accountName,
        currencyCode: currency,
        timeZone: timezone,
        ...(loginCustomerId ? { loginCustomerId } : {}),
      });
      const data = res.data;
      // If API returns success: false, throw as error so react-query handles it
      if ('success' in data && !data.success) {
        const error: any = new Error(data.message || 'API request failed');
        error.response = { data };
        throw error;
      }
      return res;
    },
    onSuccess: (res) => {
      const data = res.data;
      if ('success' in data && data.success) {
        setCreatedAccount({
          customerId: data.customerId,
          resourceName: data.resourceName,
        });
        qc.invalidateQueries({ queryKey: ['accounts'] });
        qc.invalidateQueries({ queryKey: ['account-records'] });
        qc.invalidateQueries({ queryKey: ['audit-logs'] });
        setAccountName('');
        setDismissedError(false);
        setShowConfirm(false);
      } else {
        // Handle API error response (success: false)
        setShowConfirm(false);
        setDismissedError(false);
      }
    },
    onError: (err: any) => {
      setShowConfirm(false);
      setDismissedError(false);
    },
  });

  // Extract error from axios error or mutation error
  const mutationError = createMutation.error as any;
  const apiError: ApiError | null = mutationError?.response?.data
    || (mutationError?.success === false ? mutationError : null)
    || null;

  const isFormValid = accountName.trim().length > 0 && config && !createMutation.isPending;
  const effectiveManagerId = loginCustomerId || config?.managerCustomerId || TEST_MANAGER_CUSTOMER_ID;

  return (
    <div className="w-full max-w-7xl space-y-6">
      {/* Page Header with Test Mode Badge */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create Test Client Account</h1>
              <p className="mt-1 text-sm text-slate-500">
                Create a new Google Ads client account via{' '}
                <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded">CustomerService.CreateCustomerClient</code>
              </p>
            </div>
          </div>
        </div>
        <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-amber-200">
          <Shield className="h-3 w-3 mr-1" />
          TEST MODE
        </Badge>
      </div>

      {/* Test Mode Banner */}
      <TestModeBanner />

      {/* Configuration Error */}
      {!config && (
        <ErrorAlert
          error={{
            code: 'CONFIG_MISSING',
            message: 'Google Ads API configuration is missing. Please configure your settings first.',
            suggestion: 'Navigate to Settings to set up your Google Ads API credentials.',
          }}
        />
      )}

      {/* API Error */}
      {apiError && !dismissedError && (
        <ErrorAlert
          error={apiError}
          onDismiss={() => setDismissedError(true)}
        />
      )}

      {/* Network/Other Error Fallback */}
      {createMutation.error && !apiError && !dismissedError && (
        <ErrorAlert
          error={{
            code: 'NETWORK_ERROR',
            message: createMutation.error.message || 'An unexpected error occurred',
          }}
          onDismiss={() => setDismissedError(true)}
        />
      )}

      {/* Success Message */}
      {createdAccount && (
        <SuccessAccountCard
          customerId={createdAccount.customerId}
          resourceName={createdAccount.resourceName}
          apiMethod="CustomerService.CreateCustomerClient"
          mode="TEST"
          onCreateAnother={() => setCreatedAccount(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <SectionCard
            title="Account Details"
            subtitle="Enter the details for your new test client account."
          >
            <div className="space-y-5">
              {managerAccounts.length > 0 && (
                <FormField
                  label="Login Customer ID"
                  hint="Select a manager account to use as the login-customer-id header."
                >
                  <Select
                    value={loginCustomerId ?? '__default__'}
                    onValueChange={(v) => setLoginCustomerId(v === '__default__' ? null : v)}
                  >
                    <SelectTrigger className="h-11 bg-white">
                      <SelectValue placeholder="Use default from config…" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__default__">
                        Manager (default) · {config?.managerCustomerId ?? TEST_MANAGER_CUSTOMER_ID}
                      </SelectItem>
                      {managerAccounts.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.descriptiveName || '(unnamed)'} · {a.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              )}

              <FormField
                label="Account Name"
                htmlFor="account-name"
                required
                hint="A descriptive name for this test account (1-255 characters)."
              >
                <Input
                  id="account-name"
                  placeholder="e.g., My Test Account - Cambodia Campaign"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="h-11 bg-white"
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Currency Code" required>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="h-11 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField label="Timezone" required>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger className="h-11 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              <Button
                className="w-full h-12 text-base font-medium bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                disabled={!isFormValid}
                onClick={() => setShowConfirm(true)}
              >
                <PlusCircle className="h-5 w-5 mr-2" />
                Preview & Create Account
              </Button>
            </div>
          </SectionCard>

          {/* Audit Logs */}
          <AuditLogsTable
            logs={auditLogsData?.logs || []}
            isLoading={logsLoading}
            title="Recent Account Creation Logs"
            subtitle="Latest API calls for account creation via CustomerService.CreateCustomerClient"
          />
        </div>

        {/* Sidebar: API Info */}
        <div className="space-y-6">
          <ApiUsageInfoCard
            apiMethod="CustomerService.CreateCustomerClient"
            mode="TEST"
            managerCustomerId={effectiveManagerId}
            operationType="Account Creation"
            purpose="Create a test client account under a test manager account"
            createdCustomerId={createdAccount?.customerId || null}
            resourceName={createdAccount?.resourceName || null}
          />

          {/* Quick Info */}
          <SectionCard title="Developer Token Review Info" subtitle="For Google Ads API approval">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <span className="text-slate-600">
                  This feature demonstrates safe API usage for account creation with proper audit logging.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                <span className="text-slate-600">
                  All accounts are created as TEST accounts with no billing setup and cannot serve real ads.
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <p className="text-xs text-slate-500 uppercase font-medium tracking-wide mb-1">Test Manager ID</p>
                <code className="text-sm font-mono text-slate-700">{TEST_MANAGER_CUSTOMER_ID}</code>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmCreateAccountModal
        open={showConfirm}
        accountName={accountName}
        currency={currency}
        timezone={timezone}
        loginCustomerId={loginCustomerId}
        managerCustomerId={effectiveManagerId}
        apiMethod="CustomerService.CreateCustomerClient"
        mode="TEST"
        loading={createMutation.isPending}
        onConfirm={() => createMutation.mutate()}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
