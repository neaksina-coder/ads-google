import { adsPost, AdsRequestOptions } from './client';
import { assertTestModeAllowed } from './testModeGuard';

export type ReportType = 'account' | 'campaign' | 'ad_group' | 'keyword' | 'search_term';

interface ReportDateRange {
  startDate: string;
  endDate: string;
}

const REPORT_GAQL: Record<ReportType, string> = {
  account: `SELECT customer.id, customer.descriptive_name, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr, metrics.average_cpc FROM customer WHERE segments.date BETWEEN '{START}' AND '{END}'`,
  campaign: `SELECT campaign.id, campaign.name, campaign.status, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr, metrics.average_cpc FROM campaign WHERE segments.date BETWEEN '{START}' AND '{END}' ORDER BY metrics.impressions DESC LIMIT 200`,
  ad_group: `SELECT ad_group.id, ad_group.name, ad_group.status, campaign.name, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr, metrics.average_cpc FROM ad_group WHERE segments.date BETWEEN '{START}' AND '{END}' ORDER BY metrics.impressions DESC LIMIT 200`,
  keyword: `SELECT ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, campaign.name, ad_group.name, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr, metrics.average_cpc FROM keyword_view WHERE segments.date BETWEEN '{START}' AND '{END}' ORDER BY metrics.impressions DESC LIMIT 200`,
  search_term: `SELECT search_term_view.search_term, campaign.name, ad_group.name, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr, metrics.average_cpc FROM search_term_view WHERE segments.date BETWEEN '{START}' AND '{END}' ORDER BY metrics.impressions DESC LIMIT 200`,
};

export async function runReport(
  customerId: string,
  reportType: ReportType,
  dateRange: ReportDateRange,
  opts: AdsRequestOptions
): Promise<{ rows: unknown[]; gaql: string; requestId?: string }> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');

  const gaql = REPORT_GAQL[reportType]
    .replace('{START}', dateRange.startDate)
    .replace('{END}', dateRange.endDate);

  const res = await adsPost<{ results?: unknown[] }>(
    `customers/${clean}/googleAds:search`,
    opts,
    { query: gaql }
  );

  return {
    rows: res.data.results ?? [],
    gaql,
    requestId: res.requestId,
  };
}

function flattenRow(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const flatKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenRow(value as Record<string, unknown>, flatKey));
    } else {
      result[flatKey] = value;
    }
  }
  return result;
}

export async function runCustomQuery(
  customerId: string,
  query: string,
  opts: AdsRequestOptions
): Promise<{ rows: Record<string, unknown>[]; requestId?: string }> {
  assertTestModeAllowed(customerId);
  const clean = customerId.replace(/-/g, '');

  const res = await adsPost<{ results?: Record<string, unknown>[] }>(
    `customers/${clean}/googleAds:search`,
    opts,
    { query }
  );

  const rows = (res.data.results ?? []).map((r) => flattenRow(r));
  return { rows, requestId: res.requestId };
}
