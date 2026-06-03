import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Search } from 'lucide-react';
import api from '@/lib/api';
import { CampaignRecord, CustomerInfo, GoogleAdsConfig } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { CampaignRecordsTable } from '@/components/campaigns/CampaignRecordsTable';
import { EditCampaignModal } from '@/components/campaigns/EditCampaignModal';
import { RemoveCampaignModal } from '@/components/campaigns/RemoveCampaignModal';
import { ErrorAlert } from '@/components/campaigns/ErrorAlert';
import { EmptyState } from '@/components/campaigns/EmptyState';

interface AccountsResponse {
  managerAccounts: CustomerInfo[];
  customerAccounts: CustomerInfo[];
}

interface CampaignRecordsResponse {
  success: boolean;
  campaigns: CampaignRecord[];
}

const CUSTOMER_PLACEHOLDER = '__select_customer__';

export function CampaignManage() {
  const queryClient = useQueryClient();
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ENABLED' | 'PAUSED'>('ALL');
  const [editingCampaign, setEditingCampaign] = useState<CampaignRecord | null>(null);
  const [removingCampaign, setRemovingCampaign] = useState<CampaignRecord | null>(null);

  const { data: accountsData } = useQuery<AccountsResponse>({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get('/google-ads/accounts')).data,
  });

  const { data: configData } = useQuery<GoogleAdsConfig | null>({
    queryKey: ['google-ads-config'],
    queryFn: async () => (await api.get('/google-ads/config')).data,
  });

  const customerAccounts = accountsData?.customerAccounts ?? [];

  useEffect(() => {
    if (!selectedCustomerId && customerAccounts.length > 0) {
      const firstEnabled = customerAccounts.find((a) => a.status === 'ENABLED') ?? customerAccounts[0];
      if (firstEnabled) {
        setSelectedCustomerId(firstEnabled.id);
      }
    }
  }, [customerAccounts, selectedCustomerId]);

  const selectedCustomer = customerAccounts.find((c) => c.id === selectedCustomerId) ?? null;

  const loginCustomerId = useMemo(() => {
    if (selectedCustomer?.parentMccId) return selectedCustomer.parentMccId;
    return configData?.managerCustomerId ?? '';
  }, [configData?.managerCustomerId, selectedCustomer?.parentMccId]);

  const {
    data: campaignRecordsData,
    isLoading: isCampaignsLoading,
    error: campaignsError,
    refetch,
  } = useQuery<CampaignRecordsResponse>({
    queryKey: ['campaign-records', selectedCustomerId, search, statusFilter],
    enabled: !!selectedCustomerId,
    queryFn: async () => {
      const params: Record<string, string> = { customerId: selectedCustomerId };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;
      return (await api.get('/campaign-records', { params })).data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: {
      campaignId: string;
      customerId: string;
      loginCustomerId: string;
      resourceName: string;
      campaignName?: string;
      status?: 'PAUSED' | 'ENABLED';
      startDateTime?: string;
      endDateTime?: string;
      targetCpcMicros?: number;
      budgetId?: string;
      amountMicros?: number;
      budgetName?: string;
      hasCampaignChanges: boolean;
      hasBudgetChanges: boolean;
      confirm: true;
    }) => {
      if (payload.hasCampaignChanges) {
        await api.patch(`/google-ads/campaigns/${payload.campaignId}`, {
          customerId: payload.customerId,
          loginCustomerId: payload.loginCustomerId,
          resourceName: payload.resourceName,
          campaignName: payload.campaignName,
          status: payload.status,
          startDateTime: payload.startDateTime,
          endDateTime: payload.endDateTime,
          targetCpcMicros: payload.targetCpcMicros,
          confirm: payload.confirm,
        });
      }

      if (
        payload.hasBudgetChanges &&
        payload.budgetId &&
        typeof payload.amountMicros === 'number' &&
        payload.amountMicros > 0
      ) {
        await api.patch(`/google-ads/campaigns/${payload.campaignId}/budget`, {
          customerId: payload.customerId,
          loginCustomerId: payload.loginCustomerId,
          budgetId: payload.budgetId,
          amountMicros: payload.amountMicros,
          budgetName: payload.budgetName,
        });
      }
    },
    onSuccess: () => {
      setEditingCampaign(null);
      queryClient.invalidateQueries({ queryKey: ['campaign-records'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (payload: {
      campaignId: string;
      customerId: string;
      loginCustomerId: string;
      resourceName: string;
      confirm: true;
    }) =>
      api.delete(`/google-ads/campaigns/${payload.campaignId}`, {
        data: payload,
      }),
    onSuccess: () => {
      setRemovingCampaign(null);
      queryClient.invalidateQueries({ queryKey: ['campaign-records'] });
    },
  });

  const mutationError = (updateMutation.error ?? removeMutation.error) as (Error & { code?: string }) | null;
  const apiError = (campaignsError ?? mutationError) as (Error & { code?: string }) | null;

  const campaigns = campaignRecordsData?.campaigns ?? [];
  const selectedCustomerLabel = selectedCustomer
    ? `${selectedCustomer.descriptiveName || selectedCustomer.id} - ${selectedCustomer.id}`
    : 'No customer selected';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaign Management"
        subtitle={`Selected customer: ${selectedCustomerLabel}`}
        actions={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-1.5 h-4 w-4" /> Refresh
          </Button>
        }
      />

      {apiError && (
        <SectionCard>
          <ErrorAlert message={apiError.message} code={apiError.code} />
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Filters" subtitle="Choose customer account and search campaign records from MongoDB.">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Select
            value={selectedCustomerId || CUSTOMER_PLACEHOLDER}
            onValueChange={(value) => {
              if (value !== CUSTOMER_PLACEHOLDER) {
                setSelectedCustomerId(value);
              }
            }}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Select customer account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CUSTOMER_PLACEHOLDER} disabled>
                Select customer account
              </SelectItem>
              {customerAccounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.descriptiveName || account.id} - {account.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="h-10 pl-9"
              placeholder="Search by name, ID, resource name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'ALL' | 'ENABLED' | 'PAUSED')}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="ENABLED">ENABLED</SelectItem>
              <SelectItem value="PAUSED">PAUSED</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </SectionCard>

      <SectionCard title="Campaign Records" subtitle="Data source: MongoDB collection campaignrecords." noPadding>
        {!selectedCustomerId ? (
          <EmptyState
            title="Select a customer account first"
            description="Choose a customer ID to load campaign records."
          />
        ) : isCampaignsLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="grid grid-cols-5 gap-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns found for this customer account."
            description="Create a campaign to see it here."
          />
        ) : (
          <CampaignRecordsTable
            campaigns={campaigns}
            onEdit={(campaign) => setEditingCampaign(campaign)}
            onRemove={(campaign) => setRemovingCampaign(campaign)}
          />
        )}
      </SectionCard>

      <EditCampaignModal
        open={!!editingCampaign}
        campaign={editingCampaign}
        loginCustomerId={loginCustomerId}
        loading={updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setEditingCampaign(null);
        }}
        onSubmit={(payload) =>
          editingCampaign &&
          updateMutation.mutate({
            campaignId: editingCampaign.campaignId,
            ...payload,
          })
        }
      />

      <RemoveCampaignModal
        open={!!removingCampaign}
        campaign={removingCampaign}
        loginCustomerId={loginCustomerId}
        onOpenChange={(open) => {
          if (!open) setRemovingCampaign(null);
        }}
        onSubmit={(payload) =>
          removingCampaign &&
          removeMutation.mutate({
            campaignId: removingCampaign.campaignId,
            ...payload,
          })
        }
      />
    </div>
  );
}
