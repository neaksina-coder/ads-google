import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { CustomerInfo, ReportRow } from '@/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FormField } from '@/components/shared/FormSection';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Download, Play, BarChart2 } from 'lucide-react';

const PRESET_QUERIES: Record<string, string> = {
  'Campaign Performance': `SELECT campaign.id, campaign.name, campaign.status, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.ctr, metrics.average_cpc FROM campaign WHERE segments.date DURING LAST_30_DAYS ORDER BY metrics.impressions DESC LIMIT 50`,
  'Ad Group Performance': `SELECT campaign.name, ad_group.id, ad_group.name, ad_group.status, metrics.impressions, metrics.clicks, metrics.cost_micros FROM ad_group WHERE segments.date DURING LAST_30_DAYS LIMIT 50`,
  'Keyword Performance': `SELECT campaign.name, ad_group.name, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, metrics.impressions, metrics.clicks, metrics.cost_micros FROM keyword_view WHERE segments.date DURING LAST_30_DAYS LIMIT 50`,
  'Search Term Report': `SELECT search_term_view.search_term, metrics.impressions, metrics.clicks, metrics.cost_micros, campaign.name FROM search_term_view WHERE segments.date DURING LAST_30_DAYS ORDER BY metrics.impressions DESC LIMIT 50`,
};

interface AccountsResponse {
  managerAccounts: CustomerInfo[];
  customerAccounts: CustomerInfo[];
}

const USE_DEFAULT_CUSTOMER = '__use_default_customer__';

function exportCsv(rows: ReportRow[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]!);
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? '')).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function Reports() {
  const [customerId, setCustomerId] = useState(USE_DEFAULT_CUSTOMER);
  const [loginCustomerId, setLoginCustomerId] = useState('');
  const [query, setQuery] = useState(PRESET_QUERIES['Campaign Performance']!);
  const [results, setResults] = useState<ReportRow[] | null>(null);

  const { data: accountsData } = useQuery<AccountsResponse>({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get('/google-ads/accounts')).data,
  });

  const managerAccounts = accountsData?.managerAccounts ?? [];
  const customerAccounts = accountsData?.customerAccounts ?? [];
  const filteredCustomerAccounts =
    !loginCustomerId
      ? customerAccounts
      : customerAccounts.filter((a) => a.parentMccId === loginCustomerId);

  useEffect(() => {
    if (loginCustomerId || customerId === USE_DEFAULT_CUSTOMER) return;
    const selectedCustomer = customerAccounts.find((a) => a.id === customerId);
    if (selectedCustomer?.parentMccId) {
      setLoginCustomerId(selectedCustomer.parentMccId);
    }
  }, [customerAccounts, customerId, loginCustomerId]);

  useEffect(() => {
    if (customerId === USE_DEFAULT_CUSTOMER) return;
    const hasSelectedCustomer = filteredCustomerAccounts.some((a) => a.id === customerId);
    if (!hasSelectedCustomer) {
      setCustomerId(USE_DEFAULT_CUSTOMER);
    }
  }, [customerId, filteredCustomerAccounts]);

  const mutation = useMutation({
    mutationFn: () =>
      api.post<{ rows: ReportRow[] }>('/google-ads/reports/run', {
        customerId: customerId === USE_DEFAULT_CUSTOMER ? '' : customerId,
        loginCustomerId,
        query,
      }),
    onSuccess: (res) => setResults(res.data.rows),
  });

  const apiError = mutation.error as (Error & { code?: string }) | null;
  const columns = results?.length ? Object.keys(results[0]!) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Execute GAQL queries via GoogleAdsService.SearchStream."
        actions={
          results ? (
            <Button variant="outline" size="sm" onClick={() => exportCsv(results)}>
              <Download className="h-4 w-4 mr-1.5" /> Export CSV
            </Button>
          ) : undefined
        }
      />

      <SectionCard title="Query Builder" subtitle="Build and run Google Ads Query Language (GAQL) reports.">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Login Customer ID (Manager)" hint="Required when querying a client account. Set to the manager account ID.">
              <Select value={loginCustomerId || undefined} onValueChange={setLoginCustomerId}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select manager account" />
                </SelectTrigger>
                <SelectContent>
                  {managerAccounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.descriptiveName || a.id} - {a.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Customer ID" hint="The client account to query. Leave blank to use the default test customer ID.">
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select customer account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={USE_DEFAULT_CUSTOMER}>Use default test customer ID</SelectItem>
                  {filteredCustomerAccounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.descriptiveName || a.id} - {a.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Preset Queries</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(PRESET_QUERIES).map((name) => (
                <button
                  key={name}
                  onClick={() => setQuery(PRESET_QUERIES[name]!)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                    query === PRESET_QUERIES[name]
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-[#2563EB]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <FormField label="GAQL Query" hint="Google Ads Query Language. Use SELECT, FROM, WHERE, ORDER BY, LIMIT.">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-y"
            />
          </FormField>

          <Button
            onClick={() => mutation.mutate()}
            disabled={!query || mutation.isPending}
          >
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Running…
              </span>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" /> Run Query
              </>
            )}
          </Button>
        </div>
      </SectionCard>

      {apiError && <ApiErrorCard message={apiError.message} code={apiError.code} />}

      {results !== null && (
        <SectionCard
          title={`Results`}
          subtitle={`${results.length} row${results.length !== 1 ? 's' : ''} returned`}
          noPadding
        >
          {results.length === 0 ? (
            <EmptyState
              icon={BarChart2}
              title="No results returned"
              description="The query ran successfully but returned no matching rows."
            />
          ) : (
            <div className="overflow-x-auto rounded-b-2xl">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                    {columns.map((col) => (
                      <th key={col} className="px-4 py-3 first:pl-6 text-left font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {results.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      {columns.map((col) => (
                        <td key={col} className="px-4 py-2.5 first:pl-6 font-mono text-slate-700 whitespace-nowrap">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}
    </div>
  );
}
