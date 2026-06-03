import { Clock, Server, User, Activity, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { SectionCard } from './SectionCard';
import { EmptyState } from './EmptyState';

export interface AuditLog {
  _id: string;
  userEmail?: string;
  action: string;
  apiMethod: string;
  mode: 'TEST' | 'PRODUCTION';
  loginCustomerId: string;
  managerCustomerId: string;
  createdCustomerId?: string;
  resourceName?: string;
  status: 'SUCCESS' | 'FAILED';
  errorCode?: string;
  errorMessage?: string;
  createdAt: string;
}

interface AuditLogsTableProps {
  logs: AuditLog[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function StatusBadge({ status }: { status: AuditLog['status'] }) {
  if (status === 'SUCCESS') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
        <CheckCircle2 className="h-3 w-3" />
        SUCCESS
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
      <XCircle className="h-3 w-3" />
      FAILED
    </span>
  );
}

function ModeBadge({ mode }: { mode: AuditLog['mode'] }) {
  if (mode === 'TEST') {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700">
        TEST
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
      PROD
    </span>
  );
}

export function AuditLogsTable({
  logs,
  isLoading,
  title = 'Recent Account Creation Logs',
  subtitle = 'Latest API calls for account creation',
}: AuditLogsTableProps) {
  if (isLoading) {
    return (
      <SectionCard title={title} subtitle={subtitle}>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </SectionCard>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <SectionCard title={title} subtitle={subtitle}>
        <EmptyState
          icon={Activity}
          title="No logs yet"
          description="Account creation attempts will appear here."
        />
      </SectionCard>
    );
  }

  return (
    <SectionCard title={title} subtitle={subtitle}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  Time
                </div>
              </th>
              <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <div className="flex items-center gap-1.5">
                  <Server className="h-3 w-3" />
                  API Method
                </div>
              </th>
              <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Manager ID
              </th>
              <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Created ID
              </th>
              <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Mode
              </th>
              <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-3 px-3 text-sm text-slate-600 whitespace-nowrap">
                  {formatDate(log.createdAt)}
                </td>
                <td className="py-3 px-3">
                  <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                    {log.apiMethod}
                  </code>
                </td>
                <td className="py-3 px-3">
                  <code className="text-xs font-mono text-slate-600">{log.managerCustomerId}</code>
                </td>
                <td className="py-3 px-3">
                  {log.createdCustomerId ? (
                    <code className="text-xs font-mono bg-green-50 text-green-700 px-1.5 py-0.5 rounded">
                      {log.createdCustomerId}
                    </code>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </td>
                <td className="py-3 px-3 text-center">
                  <ModeBadge mode={log.mode} />
                </td>
                <td className="py-3 px-3 text-center">
                  <StatusBadge status={log.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards View */}
      <div className="sm:hidden space-y-3 mt-4">
        {logs.map((log) => (
          <div key={log._id} className="bg-slate-50 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{formatDate(log.createdAt)}</span>
              <div className="flex items-center gap-2">
                <ModeBadge mode={log.mode} />
                <StatusBadge status={log.status} />
              </div>
            </div>
            <code className="block text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-700">
              {log.apiMethod}
            </code>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Manager: <code className="text-slate-700">{log.managerCustomerId}</code></span>
              {log.createdCustomerId && (
                <span className="text-slate-500">Created: <code className="text-green-700">{log.createdCustomerId}</code></span>
              )}
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
