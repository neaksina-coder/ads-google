import { Code2, Shield, Server, Activity } from 'lucide-react';
import { SectionCard } from './SectionCard';

interface ApiUsageInfoCardProps {
  apiMethod?: string;
  mode?: 'TEST' | 'PRODUCTION';
  managerCustomerId?: string;
  operationType?: string;
  purpose?: string;
  createdCustomerId?: string | null;
  resourceName?: string | null;
}

export function ApiUsageInfoCard({
  apiMethod = 'CustomerService.CreateCustomerClient',
  mode = 'TEST',
  managerCustomerId = '815-623-9884',
  operationType = 'Account Creation',
  purpose = 'Create a test client account under a test manager account',
  createdCustomerId,
  resourceName,
}: ApiUsageInfoCardProps) {
  const isTestMode = mode === 'TEST';

  return (
    <SectionCard
      title="Developer Token Review Info"
      subtitle="API usage details for Google Ads developer token approval"
      className="bg-gradient-to-br from-slate-50 to-white"
    >
      <div className="space-y-4">
        {/* Mode Badge */}
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              isTestMode
                ? 'bg-amber-100 text-amber-700 border border-amber-200'
                : 'bg-green-100 text-green-700 border border-green-200'
            }`}
          >
            <Shield className="h-3 w-3" />
            {isTestMode ? 'TEST MODE' : 'PRODUCTION MODE'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">
            <Server className="h-3 w-3" />
            {operationType}
          </span>
        </div>

        {/* API Method Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium uppercase tracking-wide">
              <Code2 className="h-3 w-3" />
              API Method
            </div>
            <code className="block text-xs font-mono bg-slate-100 border border-slate-200 px-2 py-1.5 rounded-lg text-slate-700 break-all">
              {apiMethod}
            </code>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium uppercase tracking-wide">
              <Activity className="h-3 w-3" />
              Operation Type
            </div>
            <div className="text-sm font-medium text-slate-700">{operationType}</div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Manager Customer ID</div>
            <code className="block text-xs font-mono bg-slate-100 border border-slate-200 px-2 py-1.5 rounded-lg text-slate-700">
              {managerCustomerId}
            </code>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Mode</div>
            <div className={`text-sm font-medium ${isTestMode ? 'text-amber-600' : 'text-green-600'}`}>
              {mode}
            </div>
          </div>
        </div>

        {/* Purpose */}
        <div className="space-y-1">
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Purpose</div>
          <p className="text-sm text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
            {purpose}
          </p>
        </div>

        {/* Success Result - Only show if created */}
        {createdCustomerId && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-semibold text-green-700">Account Created Successfully</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Created Customer ID</div>
                <code className="block text-sm font-mono bg-green-50 border border-green-200 px-2 py-1.5 rounded-lg text-green-700 font-semibold">
                  {createdCustomerId}
                </code>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Resource Name</div>
                <code className="block text-xs font-mono bg-green-50 border border-green-200 px-2 py-1.5 rounded-lg text-green-700 break-all">
                  {resourceName || `customers/${createdCustomerId}`}
                </code>
              </div>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
