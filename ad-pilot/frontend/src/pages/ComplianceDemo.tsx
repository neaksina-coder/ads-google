import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { SectionCard } from '@/components/shared/SectionCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CheckCircle2, XCircle, ShieldCheck, ExternalLink, Mail, Lock, FileText } from 'lucide-react';

interface ComplianceItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'info';
  detail: string;
}

interface ComplianceData {
  testMode: boolean;
  basicAccessApproved: boolean;
  checklist: ComplianceItem[];
  contactEmail: string;
  privacyPolicyUrl: string;
  termsUrl: string;
  googleAdsApiTosUrl: string;
}

export function ComplianceDemo() {
  const { data, isLoading } = useQuery<ComplianceData>({
    queryKey: ['compliance'],
    queryFn: async () => (await api.get('/compliance')).data,
  });

  function itemVariant(status: string) {
    if (status === 'pass') return 'success';
    if (status === 'warn') return 'warning';
    return 'secondary';
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB]">
            <ShieldCheck className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Compliance Demo</h1>
        </div>
        <p className="text-sm text-slate-500">
          Demonstrates Google Ads API developer program compliance for reviewer access.
        </p>
      </div>

      {/* Reviewer banner */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
        <p className="font-semibold text-blue-900 mb-2">For Google Ads API Reviewers</p>
        <p className="text-sm text-blue-700">
          This application uses a <strong>test developer token</strong> operating in test mode. All API calls are
          made only to Google Ads test accounts. No production customer data is accessed unless
          <code className="mx-1 text-xs bg-blue-100 px-1.5 py-0.5 rounded">BASIC_ACCESS_APPROVED</code> is true.
        </p>
        <p className="text-sm text-blue-700 mt-2">
          All API calls are logged with full request/response context. Mutations require explicit user confirmation.
          Refresh tokens are encrypted with AES-256-GCM before storage.
        </p>
      </div>

      {isLoading && (
        <SectionCard title="Compliance Checklist">
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-7 w-7 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {data && (
        <>
          <div className="flex gap-2 flex-wrap">
            <StatusBadge
              status={data.testMode ? 'TEST MODE ACTIVE' : 'PRODUCTION MODE'}
              variant={data.testMode ? 'warning' : 'success'}
            />
            <StatusBadge
              status={`Basic Access: ${data.basicAccessApproved ? 'Approved' : 'Pending'}`}
              variant={data.basicAccessApproved ? 'success' : 'warning'}
            />
          </div>

          <SectionCard
            title="Compliance Checklist"
            subtitle="Required items for Google Ads API Basic Access review."
          >
            <div className="space-y-2">
              {data.checklist.map((item) => (
                <div key={item.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-green-200 transition-all">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 mt-0.5 ${
                    item.status === 'pass' ? 'bg-green-100' : 'bg-amber-100'
                  }`}>
                    {item.status === 'pass' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-amber-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                      <StatusBadge
                        status={item.status.toUpperCase()}
                        variant={item.status === 'pass' ? 'success' : item.status === 'warn' ? 'warning' : 'info'}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <SectionCard title="Legal Documents">
              <div className="space-y-2">
                {[
                  { label: 'Privacy Policy', url: data.privacyPolicyUrl, icon: Lock },
                  { label: 'Terms of Service', url: data.termsUrl, icon: FileText },
                  { label: 'Google Ads API ToS', url: data.googleAdsApiTosUrl, icon: ShieldCheck },
                ].map(({ label, url, icon: Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:border-blue-200 hover:bg-blue-50/50 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 group-hover:bg-blue-100">
                        <Icon className="h-3.5 w-3.5 text-slate-500 group-hover:text-[#2563EB]" />
                      </div>
                      <span className="text-sm font-medium text-slate-800">{label}</span>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#2563EB]" />
                  </a>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Contact Information">
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <Mail className="h-4 w-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Contact Email</p>
                    <a href={`mailto:${data.contactEmail}`} className="text-sm font-medium text-[#2563EB] hover:underline">
                      {data.contactEmail}
                    </a>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <p className="font-medium text-slate-700 mb-1">Data Handling</p>
                  Only API call metadata is stored (no ad account data, no creative content).
                  OAuth tokens are encrypted with AES-256-GCM. No third-party sharing.
                </div>
              </div>
            </SectionCard>
          </div>
        </>
      )}
    </div>
  );
}
