import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { KeywordIdea } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FormField } from '@/components/shared/FormSection';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Search, Lightbulb } from 'lucide-react';

function competitionVariant(c: string): 'danger' | 'warning' | 'success' {
  if (c === 'HIGH') return 'danger';
  if (c === 'MEDIUM') return 'warning';
  return 'success';
}

export function KeywordPlanner() {
  const [customerId, setCustomerId] = useState('');
  const [keywords, setKeywords] = useState('google ads management, ppc tool');
  const [url, setUrl] = useState('');
  const [ideas, setIdeas] = useState<KeywordIdea[] | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      api.post<{ ideas: KeywordIdea[] }>('/google-ads/keyword-plan/ideas', {
        customerId,
        keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
        url: url || undefined,
      }),
    onSuccess: (res) => setIdeas(res.data.ideas),
  });

  const apiError = mutation.error as (Error & { code?: string }) | null;

  function formatMicros(micros?: string) {
    if (!micros) return '—';
    return `$${(parseInt(micros, 10) / 1_000_000).toFixed(2)}`;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Keyword Planner"
        subtitle="Generate keyword ideas via KeywordPlanIdeaService.GenerateKeywordIdeas."
      />

      <SectionCard title="Generate Keyword Ideas" subtitle="Enter seed keywords or a URL to get keyword suggestions.">
        <div className="space-y-4">
          <FormField label="Customer ID" hint="Leave blank to use the configured test customer ID.">
            <Input
              placeholder="e.g. 1234567890"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="h-11 max-w-sm"
            />
          </FormField>

          <FormField label="Seed Keywords" hint="Comma-separated. e.g. google ads, ppc tool">
            <Input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="keyword one, keyword two"
              className="h-11"
            />
          </FormField>

          <FormField label="Seed URL" hint="Optional. Extracts keyword ideas from this page.">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="h-11"
            />
          </FormField>

          <Button onClick={() => mutation.mutate()} disabled={!keywords || mutation.isPending}>
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating…
              </span>
            ) : (
              <><Search className="h-4 w-4 mr-2" />Generate Ideas</>
            )}
          </Button>
        </div>
      </SectionCard>

      {apiError && <ApiErrorCard message={apiError.message} code={apiError.code} />}

      {ideas !== null && (
        <SectionCard
          title="Keyword Ideas"
          subtitle={`${ideas.length} idea${ideas.length !== 1 ? 's' : ''} returned`}
          noPadding
        >
          {ideas.length === 0 ? (
            <EmptyState
              icon={Lightbulb}
              title="No keyword ideas returned"
              description="Try different seed keywords or a page URL."
            />
          ) : (
            <div className="overflow-x-auto rounded-b-2xl">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Keyword</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Avg Monthly</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Competition</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Low Bid</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 pr-6">High Bid</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {ideas.map((idea, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs font-medium text-slate-800">{idea.text}</td>
                      <td className="px-4 py-3 text-slate-700">{idea.avgMonthlySearches?.toLocaleString() ?? '—'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={idea.competition} variant={competitionVariant(idea.competition)} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{formatMicros(idea.lowTopOfPageBidMicros)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 pr-6">{formatMicros(idea.highTopOfPageBidMicros)}</td>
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
