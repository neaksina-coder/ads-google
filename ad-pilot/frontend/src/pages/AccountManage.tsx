import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { CustomerInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { AlertTriangle, Building2, Users, RefreshCw, PlusCircle, Copy, Check, Filter, X, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface AccountsResponse {
  success: boolean;
  mode: 'TEST' | 'PRODUCTION';
  managerAccounts: CustomerInfo[];
  customerAccounts: CustomerInfo[];
  productionAccountsBlocked: boolean;
}

function CopyableText({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1 text-sm text-slate-600 hover:text-[#2563EB] transition-colors"
      title={`Copy ${label}`}
    >
      <span className="font-mono">{text}</span>
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-slate-400" />}
    </button>
  );
}

interface AccountCardProps {
  account: CustomerInfo;
  type: 'MANAGER' | 'CUSTOMER';
  onSelect?: () => void;
  isSelected?: boolean;
}

function AccountCard({ account, type, onSelect, isSelected }: AccountCardProps) {
  const isManager = type === 'MANAGER';

  return (
    <div className={`rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow ${isSelected ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200'}`}>
      {/* Header with name and badges */}
      <div className="mb-4">
        <h3 className="font-semibold text-slate-900 text-lg mb-2">
          {account.descriptiveName || '(unnamed)'}
        </h3>
        <div className="flex gap-1.5 flex-wrap">
          {account.testAccount && <StatusBadge status="TEST" />}
          <StatusBadge status={isManager ? 'MCC' : 'CUSTOMER'} variant={isManager ? 'MANAGER' : 'CUSTOMER'} />
        </div>
      </div>

      {/* Account details */}
      <div className="space-y-2.5 text-sm">
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 uppercase tracking-wide">Customer ID</span>
          <CopyableText text={account.id} label="Customer ID" />
        </div>

        <div className="flex flex-col">
          <span className="text-xs text-slate-500 uppercase tracking-wide">Resource Name</span>
          <CopyableText text={account.resourceName} label="Resource Name" />
        </div>

        {!isManager && account.parentMccId && (
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 uppercase tracking-wide">Parent MCC</span>
            <span className="font-mono text-slate-700">{account.parentMccId}</span>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-2">
          <span className="text-slate-500">Status</span>
          <StatusBadge
            status={account.status}
            variant={account.status === 'ENABLED' ? 'ENABLED' : account.status === 'CLOSED' ? 'REMOVED' : 'PAUSED'}
          />
        </div>

        <div className="flex justify-between items-center">
          <span className="text-slate-500">Currency</span>
          <span className="font-medium text-slate-800">{account.currencyCode}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-slate-500">Timezone</span>
          <span className="text-xs text-slate-700">{account.timeZone}</span>
        </div>

        {isManager && onSelect && (
          <div className="pt-2 border-t border-slate-100">
            <Button
              size="sm"
              variant={isSelected ? 'default' : 'outline'}
              className="w-full"
              onClick={onSelect}
            >
              {isSelected ? (
                <><X className="h-3.5 w-3.5 mr-1.5" />Clear Filter</>
              ) : (
                <><Filter className="h-3.5 w-3.5 mr-1.5" />Show Clients</>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface AccountSectionProps {
  title: string;
  description: string;
  icon: LucideIcon;
  accounts: CustomerInfo[];
  type: 'MANAGER' | 'CUSTOMER';
  isLoading: boolean;
  emptyMessage: string;
  emptyAction?: React.ReactNode;
  selectedManagerId?: string | null;
  onSelectManager?: (id: string) => void;
  filterBadge?: React.ReactNode;
}

function AccountSection({
  title,
  description,
  icon: Icon,
  accounts,
  type,
  isLoading,
  emptyMessage,
  emptyAction,
  selectedManagerId,
  onSelectManager,
  filterBadge,
}: AccountSectionProps) {
  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-slate-100">
          <Icon className="h-5 w-5 text-slate-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {filterBadge}
          </div>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>

      {/* Accounts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-full" />
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8">
          <EmptyState
            icon={Icon}
            title={emptyMessage}
            description={type === 'CUSTOMER' ? 'Create a test client account to see it here.' : 'No manager accounts found.'}
            action={emptyAction}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              type={type}
              onSelect={type === 'MANAGER' && onSelectManager ? () => onSelectManager(account.id) : undefined}
              isSelected={type === 'MANAGER' && selectedManagerId === account.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function AccountManage() {
  const { data, isLoading, error, refetch } = useQuery<AccountsResponse>({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get('/google-ads/accounts')).data,
  });

  const [selectedManagerId, setSelectedManagerId] = useState<string | null>(null);

  const apiError = error as (Error & { code?: string }) | null;

  const allCustomers = data?.customerAccounts ?? [];
  const filteredCustomers = selectedManagerId
    ? allCustomers.filter((c) => c.parentMccId === selectedManagerId)
    : allCustomers;

  const selectedManager = selectedManagerId
    ? (data?.managerAccounts ?? []).find((m) => m.id === selectedManagerId)
    : null;

  function handleSelectManager(id: string) {
    setSelectedManagerId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Account Management"
        subtitle="Lists all accessible Google Ads accounts via CustomerService."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
            </Button>
            <Link to="/accounts/create">
              <Button size="sm">
                <PlusCircle className="h-4 w-4 mr-1.5" /> Create Account
              </Button>
            </Link>
          </>
        }
      />

      {/* Error Display */}
      {apiError && <ApiErrorCard message={apiError.message} code={apiError.code} />}

      {/* TEST MODE Warning Banner */}
      {data?.mode === 'TEST' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              TEST MODE ACTIVE
            </p>
            <p className="text-sm text-amber-700 mt-0.5">
              Only test accounts are shown. Production accounts are blocked.
            </p>
          </div>
        </div>
      )}

      {/* Production Accounts Blocked Warning */}
      {data?.productionAccountsBlocked && (
        <div className="flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="text-sm text-orange-700">
            Some production accounts were hidden. Only test accounts under approved managers are displayed.
          </p>
        </div>
      )}

      {/* Section 1: MCC / Manager Accounts */}
      <AccountSection
        title="MCC / Manager Accounts"
        description="Accounts that can manage client accounts."
        icon={Building2}
        accounts={data?.managerAccounts ?? []}
        type="MANAGER"
        isLoading={isLoading}
        emptyMessage="No manager accounts found."
        selectedManagerId={selectedManagerId}
        onSelectManager={handleSelectManager}
      />

      {/* Section 2: Customer / Client Accounts */}
      <AccountSection
        title="Customer / Client Accounts"
        description={
          selectedManager
            ? `Showing clients under manager ${selectedManager.descriptiveName || selectedManager.id}`
            : 'Client accounts under a manager account.'
        }
        icon={Users}
        accounts={filteredCustomers}
        type="CUSTOMER"
        isLoading={isLoading}
        emptyMessage={selectedManagerId ? `No clients found for manager ${selectedManagerId}.` : 'No customer/client accounts found.'}
        emptyAction={
          !selectedManagerId ? (
            <Link to="/accounts/create">
              <Button size="sm"><PlusCircle className="h-4 w-4 mr-2" />Create Test Account</Button>
            </Link>
          ) : undefined
        }
        filterBadge={
          selectedManager ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              <Filter className="h-3 w-3" />
              {selectedManager.id}
              <button onClick={() => setSelectedManagerId(null)} className="ml-0.5 hover:text-blue-900">
                <X className="h-3 w-3" />
              </button>
            </span>
          ) : undefined
        }
      />

      {/* Developer Token Review Note */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
        <p className="font-medium text-slate-700 mb-1">Developer Token Review Purpose</p>
        <p className="text-xs text-slate-500">
          This page demonstrates that AdsFlow can: (1) List accessible Google Ads accounts,
          (2) Identify MCC / Manager accounts, (3) Identify Customer / Client accounts,
          (4) Display account details safely in TEST MODE, and (5) Block production accounts.
        </p>
      </div>
    </div>
  );
}
