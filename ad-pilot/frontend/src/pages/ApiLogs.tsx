import { Fragment, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ApiLog } from '@/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { ChevronLeft, ChevronRight, RefreshCw, ScrollText, Copy, Check } from 'lucide-react';

const PAGE_SIZE = 20;

function CopyText({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="inline-flex items-center gap-1 font-mono text-xs text-slate-600 hover:text-[#2563EB] transition-colors"
    >
      {value}
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-slate-400" />}
    </button>
  );
}

export function ApiLogs() {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery<{ logs: ApiLog[]; total: number }>({
    queryKey: ['api-logs', page],
    queryFn: async () =>
      (await api.get(`/api-logs?limit=${PAGE_SIZE}&skip=${(page - 1) * PAGE_SIZE}`)).data,
  });

  const apiError = error as (Error & { code?: string }) | null;
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="API Logs"
        subtitle="Full audit log of every Google Ads API call made by this application."
        actions={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
          </Button>
        }
      />

      {apiError && <ApiErrorCard message={apiError.message} code={apiError.code} />}

      <SectionCard noPadding>
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32 ml-auto" />
              </div>
            ))}
          </div>
        ) : !data?.logs.length ? (
          <EmptyState
            icon={ScrollText}
            title="No API calls logged yet"
            description="API calls will appear here as you use the dashboard."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Service</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 pr-6">Time</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {data.logs.map((log) => (
                  <Fragment key={log._id}>
                    <tr
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => setExpanded(expanded === log._id ? null : log._id)}
                    >
                      <td className="px-6 py-3 font-mono text-xs font-medium text-slate-800">{log.actionType}</td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={String(log.responseStatus)}
                          variant={log.responseStatus >= 200 && log.responseStatus < 300 ? 'success' : 'danger'}
                        />
                      </td>
                      <td className="px-4 py-3 text-slate-600">{log.service}</td>
                      <td className="px-4 py-3">
                        {log.customerId ? <CopyText value={log.customerId} /> : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs pr-6 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                    {expanded === log._id && (
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="px-6 py-4 text-xs space-y-2">
                          <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-600">
                            <span>Method: <span className="font-mono text-slate-800">{log.method}</span></span>
                            {log.requestSummary && (
                              <span>Request: <span className="text-slate-800">{log.requestSummary}</span></span>
                            )}
                          </div>
                          {log.responseMessage && (
                            <p className="text-red-600 font-medium">{log.responseMessage}</p>
                          )}
                          {log.googleRequestId && (
                            <div className="flex items-center gap-2">
                              <span className="text-slate-500">Google Request-ID:</span>
                              <CopyText value={log.googleRequestId} />
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-500">
            Page <strong className="text-slate-900">{page}</strong> of {totalPages}
            <span className="ml-2 text-slate-400">· {data?.total} total</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
