import { adsPost, AdsRequestOptions } from './client';
import { assertTestModeAllowed } from './testModeGuard';

export interface KeywordIdeaInput {
  customerId: string;
  seedKeywords: string[];
  url?: string;
  languageId?: string;
  geoTargetIds?: string[];
}

export interface KeywordIdea {
  text: string;
  avgMonthlySearches: string;
  competition: string;
  lowTopOfPageBidMicros?: string;
  highTopOfPageBidMicros?: string;
}

export async function generateKeywordIdeas(
  input: KeywordIdeaInput,
  opts: AdsRequestOptions
): Promise<{ ideas: KeywordIdea[]; requestId?: string }> {
  assertTestModeAllowed(input.customerId);
  const clean = input.customerId.replace(/-/g, '');

  const payload: Record<string, unknown> = {
    keywordSeed: { keywords: input.seedKeywords },
    includeAdultKeywords: false,
    keywordPlanNetwork: 'GOOGLE_SEARCH',
  };

  if (input.url) {
    payload['urlSeed'] = { url: input.url };
  }

  if (input.languageId) {
    payload['language'] = `languageConstants/${input.languageId}`;
  }

  if (input.geoTargetIds?.length) {
    payload['geoTargetConstants'] = input.geoTargetIds.map(
      (id) => `geoTargetConstants/${id}`
    );
  }

  const res = await adsPost<{
    results?: Array<{
      text?: string;
      keywordIdeaMetrics?: {
        avgMonthlySearches?: string;
        competition?: string;
        lowTopOfPageBidMicros?: string;
        highTopOfPageBidMicros?: string;
      };
    }>;
  }>(`customers/${clean}/keywordPlanIdeas:generateKeywordIdeas`, opts, payload);

  const ideas: KeywordIdea[] = (res.data.results ?? []).map((r) => ({
    text: r.text ?? '',
    avgMonthlySearches: r.keywordIdeaMetrics?.avgMonthlySearches ?? '0',
    competition: r.keywordIdeaMetrics?.competition ?? 'UNSPECIFIED',
    lowTopOfPageBidMicros: r.keywordIdeaMetrics?.lowTopOfPageBidMicros,
    highTopOfPageBidMicros: r.keywordIdeaMetrics?.highTopOfPageBidMicros,
  }));

  return { ideas, requestId: res.requestId };
}

export interface KeywordPlanInput {
  customerId: string;
  planName: string;
  campaignName: string;
  adGroupName: string;
  keywords: Array<{ text: string; matchType: 'EXACT' | 'PHRASE' | 'BROAD' }>;
  languageId?: string;
  geoTargetIds?: string[];
}

export async function createKeywordPlan(
  input: KeywordPlanInput,
  opts: AdsRequestOptions
): Promise<{ keywordPlanResourceName: string; requestId?: string }> {
  assertTestModeAllowed(input.customerId);
  const clean = input.customerId.replace(/-/g, '');

  const createPlanRes = await adsPost<{ results?: Array<{ resourceName: string }> }>(
    `customers/${clean}/keywordPlans:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            name: input.planName,
            forecastPeriod: {
              dateInterval: 'NEXT_MONTH',
            },
          },
        },
      ],
    }
  );

  const planResourceName = createPlanRes.data.results?.[0]?.resourceName ?? '';

  const createCampaignRes = await adsPost<{ results?: Array<{ resourceName: string }> }>(
    `customers/${clean}/keywordPlanCampaigns:mutate`,
    opts,
    {
      operations: [
        {
          create: {
            name: input.campaignName,
            keywordPlan: planResourceName,
            keywordPlanNetwork: 'GOOGLE_SEARCH',
            ...(input.languageId ? { languageConstants: [`languageConstants/${input.languageId}`] } : {}),
            ...(input.geoTargetIds?.length
              ? { geoTargets: input.geoTargetIds.map((id) => ({ geoTargetConstant: `geoTargetConstants/${id}` })) }
              : {}),
          },
        },
      ],
    }
  );

  const campaignResourceName = createCampaignRes.data.results?.[0]?.resourceName ?? '';

  await adsPost<unknown>(`customers/${clean}/keywordPlanAdGroups:mutate`, opts, {
    operations: [
      {
        create: {
          name: input.adGroupName,
          keywordPlanCampaign: campaignResourceName,
        },
      },
    ],
  });

  return { keywordPlanResourceName: planResourceName, requestId: createPlanRes.requestId };
}
