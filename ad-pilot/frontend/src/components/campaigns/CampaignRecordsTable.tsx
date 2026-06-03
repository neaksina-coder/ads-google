import { useState } from 'react';
import { CalendarDays, Info, ReceiptText } from 'lucide-react';
import { CampaignRecord } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CampaignStatusBadge } from './CampaignStatusBadge';

interface CampaignRecordsTableProps {
  campaigns: CampaignRecord[];
  onEdit: (campaign: CampaignRecord) => void;
  onRemove: (campaign: CampaignRecord) => void;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function formatDate(value?: string): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

function formatMicrosAsUsd(value?: number): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '-';
  return `$${(value / 1_000_000).toFixed(2)}`;
}

export function CampaignRecordsTable({ campaigns, onEdit, onRemove }: CampaignRecordsTableProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailCampaign, setDetailCampaign] = useState<CampaignRecord | null>(null);

  function openDetail(campaign: CampaignRecord) {
    setDetailCampaign(campaign);
    setDetailOpen(true);
  }

  return (
    <>
      <div className="overflow-x-auto rounded-b-2xl">
        <table className="w-full min-w-[980px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/80">
              <th className="w-[260px] px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Campaign</th>
              <th className="w-[160px] px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Campaign ID</th>
              <th className="w-[140px] px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Type</th>
              <th className="w-[130px] px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Budget</th>
              <th className="w-[120px] px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Status</th>
              <th className="w-[190px] px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Created</th>
              <th className="w-[220px] px-4 py-3.5 pr-6 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {campaigns.map((campaign) => (
              <tr key={campaign._id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 leading-5">{campaign.campaignName}</p>
                    <p className="text-xs text-slate-500">MongoDB record</p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700">
                    {campaign.campaignId}
                  </span>
                </td>
                <td className="px-4 py-4 text-slate-700">
                  <span className="inline-flex rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium">
                    {campaign.advertisingChannelType}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm font-medium text-slate-700">
                  {formatMicrosAsUsd(campaign.budgetAmountMicros)}
                </td>
                <td className="px-4 py-3">
                  <CampaignStatusBadge status={campaign.status} />
                </td>
                <td className="px-4 py-4 text-xs text-slate-600">{formatDateTime(campaign.createdAt)}</td>
                <td className="px-4 py-4 pr-6">
                  <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="outline" className="h-8" onClick={() => openDetail(campaign)}>
                      <Info className="mr-1 h-3.5 w-3.5" /> Details
                    </Button>
                    <Button size="sm" variant="outline" className="h-8" onClick={() => onEdit(campaign)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="destructive" className="h-8" onClick={() => onRemove(campaign)}>
                      Remove
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl rounded-2xl border-slate-200 p-0 overflow-hidden">
          <DialogHeader>
            <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <ReceiptText className="h-4 w-4" />
                </div>
                <DialogTitle className="text-2xl">Campaign Details</DialogTitle>
              </div>
              <DialogDescription className="mt-2">Full campaign information from MongoDB record.</DialogDescription>
            </div>
          </DialogHeader>

          {detailCampaign && (
            <div className="px-6 py-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Campaign</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{detailCampaign.campaignName}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Campaign ID</p>
                    <p className="mt-1 font-mono text-sm text-slate-800">{detailCampaign.campaignId}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Type</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{detailCampaign.advertisingChannelType}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Status</p>
                    <div className="mt-1"><CampaignStatusBadge status={detailCampaign.status} /></div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Customer ID</p>
                    <p className="mt-1 font-mono text-sm text-slate-800">{detailCampaign.customerId}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Created</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-800">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                      {formatDateTime(detailCampaign.createdAt)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">End Date</p>
                    <p className="mt-1 text-sm text-slate-800">{formatDate(detailCampaign.endDate)}</p>
                  </div>
                  <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Resource Name</p>
                    <p className="mt-1 break-all font-mono text-xs text-slate-700">{detailCampaign.resourceName}</p>
                  </div>
                  <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Budget Resource</p>
                    <p className="mt-1 break-all font-mono text-xs text-slate-700">{detailCampaign.budgetResourceName || '-'}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Budget</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{formatMicrosAsUsd(detailCampaign.budgetAmountMicros)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Bid Strategy</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{detailCampaign.bidStrategyType || '-'}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 sm:col-span-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Target CPC</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{formatMicrosAsUsd(detailCampaign.targetCpcMicros)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="border-t border-slate-200 bg-white px-6 py-4">
            <Button variant="outline" className="h-10 px-5" onClick={() => setDetailOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
