import { useEffect, useState } from 'react';
import { AlertTriangle, CalendarDays, FilePenLine } from 'lucide-react';
import { CampaignRecord } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface EditCampaignPayload {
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
}

interface EditCampaignModalProps {
  open: boolean;
  campaign: CampaignRecord | null;
  loginCustomerId: string;
  loading?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: EditCampaignPayload) => void;
}

function normalizeDateInput(value?: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  const dateMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (dateMatch?.[1]) return dateMatch[1];

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function extractBudgetId(resourceName?: string): string {
  if (!resourceName) return '';
  const parts = resourceName.split('/');
  return parts[parts.length - 1] ?? '';
}

function toMicrosFromDollars(value: string): number | null {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed * 1_000_000);
}

function toCampaignBoundaryDateTime(date: string, type: 'start' | 'end'): string {
  const normalized = normalizeDateInput(date);
  if (!normalized) return '';
  return `${normalized} ${type === 'start' ? '00:00:00' : '23:59:59'}`;
}

export function EditCampaignModal({
  open,
  campaign,
  loginCustomerId,
  loading,
  onOpenChange,
  onSubmit,
}: EditCampaignModalProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [status, setStatus] = useState<'PAUSED' | 'ENABLED'>('PAUSED');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budgetAmountDollars, setBudgetAmountDollars] = useState('');
  const [targetCpcDollars, setTargetCpcDollars] = useState('');

  useEffect(() => {
    if (!campaign) return;
    setCampaignName(campaign.campaignName || '');
    setStatus((campaign.status === 'ENABLED' ? 'ENABLED' : 'PAUSED') as 'PAUSED' | 'ENABLED');
    setStartDate(normalizeDateInput(campaign.startDate));
    setEndDate(normalizeDateInput(campaign.endDate));
    setBudgetAmountDollars(
      typeof campaign.budgetAmountMicros === 'number'
        ? (campaign.budgetAmountMicros / 1_000_000).toFixed(2)
        : ''
    );
    const initialTargetMicros = campaign.targetCpcMicros ?? 0;
    setTargetCpcDollars(initialTargetMicros > 0 ? (initialTargetMicros / 1_000_000).toFixed(2) : '');
    setConfirmOpen(false);
  }, [campaign, open]);

  if (!campaign) return null;

  const budgetMicros = toMicrosFromDollars(budgetAmountDollars);
  const targetCpcMicros = toMicrosFromDollars(targetCpcDollars);

  const normalizedCampaignName = campaignName.trim();
  const originalCampaignName = (campaign.campaignName || '').trim();
  const originalStatus = (campaign.status === 'ENABLED' ? 'ENABLED' : 'PAUSED') as 'PAUSED' | 'ENABLED';
  const originalStartDate = normalizeDateInput(campaign.startDate);
  const originalEndDate = normalizeDateInput(campaign.endDate);
  const originalBudgetMicros = typeof campaign.budgetAmountMicros === 'number' ? campaign.budgetAmountMicros : null;
  const originalTargetCpcMicros = campaign.targetCpcMicros ?? null;

  const hasCampaignChanges =
    normalizedCampaignName !== originalCampaignName ||
    status !== originalStatus ||
    startDate !== originalStartDate ||
    endDate !== originalEndDate ||
    (targetCpcMicros !== null && targetCpcMicros !== originalTargetCpcMicros);

  const hasBudgetChanges = budgetMicros !== null && budgetMicros !== originalBudgetMicros;

  const canSave = !!loginCustomerId && !!normalizedCampaignName && (hasCampaignChanges || hasBudgetChanges);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl rounded-2xl border-slate-200 p-0 overflow-hidden">
          <DialogHeader>
            <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <FilePenLine className="h-4 w-4" />
                </div>
                <DialogTitle className="text-2xl">Edit Campaign</DialogTitle>
              </div>
              <DialogDescription className="mt-2 flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Update campaign fields safely in Google Ads TEST MODE.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="px-6 py-5 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 mb-3">Editable Fields</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Campaign Name</p>
                  <Input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className="h-10" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
                  <Select value={status} onValueChange={(value) => setStatus(value as 'PAUSED' | 'ENABLED')}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PAUSED">PAUSED</SelectItem>
                      <SelectItem value="ENABLED">ENABLED</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Start Date</p>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-10 pl-9" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">End Date</p>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-10 pl-9" />
                  </div>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daily Budget (USD)</p>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={budgetAmountDollars}
                    onChange={(e) => setBudgetAmountDollars(e.target.value)}
                    className="h-10"
                    placeholder="10.00"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Target CPC (USD)</p>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={targetCpcDollars}
                    onChange={(e) => setTargetCpcDollars(e.target.value)}
                    className="h-10"
                    placeholder="1.00"
                  />
                </div>
              </div>
            </div>

          </div>

          <DialogFooter className="border-t border-slate-200 bg-white px-6 py-4">
            <Button variant="outline" className="h-10 px-5" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button className="h-10 px-5" disabled={!canSave || loading} onClick={() => setConfirmOpen(true)}>
              Update Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Campaign Update</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to update this campaign in Google Ads TEST MODE.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
            <p><span className="font-semibold text-slate-600">Customer ID:</span> <span className="font-mono">{campaign.customerId}</span></p>
            <p><span className="font-semibold text-slate-600">Login Customer ID:</span> <span className="font-mono">{loginCustomerId}</span></p>
            <p><span className="font-semibold text-slate-600">Campaign ID:</span> <span className="font-mono">{campaign.campaignId}</span></p>
            <p><span className="font-semibold text-slate-600">Resource Name:</span> <span className="font-mono break-all">{campaign.resourceName}</span></p>
            <p><span className="font-semibold text-slate-600">Budget Resource:</span> <span className="font-mono break-all">{campaign.budgetResourceName || '-'}</span></p>
            <p><span className="font-semibold text-slate-600">API Method:</span> CampaignService.MutateCampaigns</p>
            <p><span className="font-semibold text-slate-600">Operation:</span> update (campaign and/or budget based on changed fields)</p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                onSubmit({
                  customerId: campaign.customerId,
                  loginCustomerId,
                  resourceName: campaign.resourceName,
                  campaignName: normalizedCampaignName !== originalCampaignName ? normalizedCampaignName : undefined,
                  status: status !== originalStatus ? status : undefined,
                  startDateTime:
                    startDate !== originalStartDate ? toCampaignBoundaryDateTime(startDate, 'start') : undefined,
                  endDateTime:
                    endDate !== originalEndDate ? toCampaignBoundaryDateTime(endDate, 'end') : undefined,
                  targetCpcMicros:
                    targetCpcMicros !== null && targetCpcMicros !== originalTargetCpcMicros
                      ? targetCpcMicros
                      : undefined,
                  budgetId: hasBudgetChanges ? extractBudgetId(campaign.budgetResourceName) : undefined,
                  amountMicros: hasBudgetChanges ? (budgetMicros ?? undefined) : undefined,
                  budgetName: hasBudgetChanges && normalizedCampaignName ? normalizedCampaignName : undefined,
                  hasCampaignChanges,
                  hasBudgetChanges,
                  confirm: true,
                })
              }
            >
              Update Campaign
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
