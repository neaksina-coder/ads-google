import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { GoogleAdsConfig, ApiLog } from '@/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/shared/StatCard';
import { SectionCard } from '@/components/shared/SectionCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  CheckCircle2, XCircle, AlertCircle, Users, Megaphone,
  BarChart2, ScrollText, ShieldCheck, Building2,
  Cpu, Activity, ArrowRight,
} from 'lucide-react';

function ChecklistItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      {ok ? (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
        </div>
      ) : (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
          <XCircle className="h-3.5 w-3.5 text-red-500" />
        </div>
      )}
      <span className={`text-sm ${ok ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>{label}</span>
      {ok && <span className="ml-auto text-xs text-green-600 font-medium">Pass</span>}
    </div>
  );
}

export function Dashboard() {
  const { user } = useAuth();

  const { data: config, isLoading: configLoading } = useQuery<GoogleAdsConfig | null>({
    queryKey: ['ads-config'],
    queryFn: async () => (await api.get<GoogleAdsConfig | null>('/google-ads/config')).data,
  });

  const { data: logsData, isLoading: logsLoading } = useQuery<{ logs: ApiLog[]; total: number }>({
    queryKey: ['api-logs', 1],
    queryFn: async () => (await api.get('/api-logs?limit=8')).data,
  });

  const checklist = [
    { id: 'oauth', label: 'Google OAuth Connected', ok: !!user },
    { id: 'manager', label: 'Test Manager Account Configured', ok: !!config?.managerCustomerId },
    { id: 'accounts', label: 'Account Management (CustomerService)', ok: true },
    { id: 'campaigns', label: 'Campaign Management (CampaignService)', ok: true },
    { id: 'reporting', label: 'Reporting (GoogleAdsService)', ok: true },
  ];

  const quickActions = [
    { to: '/accounts', label: 'View Accounts', icon: Users },
    { to: '/campaigns/create', label: 'Create Campaign', icon: Megaphone },
    { to: '/reports', label: 'Run Reports', icon: BarChart2 },
    { to: '/api-logs', label: 'API Logs', icon: ScrollText },
    { to: '/compliance', label: 'Compliance Demo', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#1e3a5f] via-[#1e40af] to-[#2563EB] p-6 text-white shadow-card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Activity className="h-4 w-4 text-blue-300" />
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-300">AdsFlow Control Center</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Google Ads API Control Center</h1>
            <p className="mt-1.5 text-sm text-blue-200 max-w-xl">
              Create, manage, report, and plan campaigns safely in test mode.
              All API calls are logged with full request/response context.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/campaigns/create">
              <Button className="bg-white text-[#1e40af] hover:bg-blue-50 font-semibold">
                <Megaphone className="h-4 w-4 mr-2" />
                New Campaign
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {configLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
              <Skeleton className="h-3 w-24 mb-3" />
              <Skeleton className="h-6 w-32" />
            </div>
          ))
        ) : (
          <>
            <StatCard
              title="Test Manager"
              value={config?.managerCustomerId ? (
                <span className="font-mono text-base">{config.managerCustomerId}</span>
              ) : 'Not configured'}
              icon={Building2}
              iconColor={config?.managerCustomerId ? 'text-blue-600' : 'text-slate-400'}
              badge={config?.managerCustomerId && <StatusBadge status="MANAGER" />}
            />
            <StatCard
              title="Developer Token"
              value={config?.developerTokenStatus?.toUpperCase() ?? 'NOT SET'}
              icon={Cpu}
              iconColor={config?.developerTokenStatus ? 'text-amber-600' : 'text-slate-400'}
              badge={
                config?.developerTokenStatus && (
                  <StatusBadge
                    status={config.developerTokenStatus.toUpperCase()}
                    variant={config.developerTokenStatus === 'test' ? 'warning' : 'success'}
                  />
                )
              }
            />
            <StatCard
              title="API Calls Logged"
              value={logsData?.total ?? '—'}
              icon={Activity}
              iconColor="text-purple-600"
              badge={<StatusBadge status="LIVE" variant="success" />}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Google Ads Access Checklist */}
        <SectionCard
          title="Google Ads Basic Access Checklist"
          subtitle="Required capabilities for Basic Access review"
        >
          {!config && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 mb-4">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-700">
                Google Ads not configured.{' '}
                <Link to="/onboarding" className="font-semibold underline">Configure now →</Link>
              </p>
            </div>
          )}
          <div className="divide-y divide-slate-100">
            {checklist.map((item) => (
              <ChecklistItem key={item.id} ok={item.ok} label={item.label} />
            ))}
          </div>
        </SectionCard>

        {/* Quick Actions */}
        <SectionCard title="Quick Actions" subtitle="Navigate to key features">
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}>
                <button className="group flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-[#2563EB] shadow-sm">
                  <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#2563EB]" />
                  {label}
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Recent API Calls */}
      <SectionCard
        title="Recent API Calls"
        subtitle="Latest Google Ads API activity"
        actions={
          <Link to="/api-logs">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        }
        noPadding
      >
        {logsLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))}
          </div>
        ) : !logsData?.logs?.length ? (
          <EmptyState
            icon={ScrollText}
            title="No API calls yet"
            description="API calls will appear here once you start using the dashboard."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Service</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 pr-6">Time</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {logsData.logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs font-medium text-slate-800">{log.actionType}</td>
                    <td className="px-4 py-3 text-slate-500">{log.service}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={String(log.responseStatus)}
                        variant={log.responseStatus >= 200 && log.responseStatus < 300 ? 'success' : 'danger'}
                      />
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs pr-6">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
