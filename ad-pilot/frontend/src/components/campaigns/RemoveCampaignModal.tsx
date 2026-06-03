import { CampaignRecord } from '@/types';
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

interface RemoveCampaignPayload {
  customerId: string;
  loginCustomerId: string;
  resourceName: string;
  confirm: true;
}

interface RemoveCampaignModalProps {
  open: boolean;
  campaign: CampaignRecord | null;
  loginCustomerId: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: RemoveCampaignPayload) => void;
}

export function RemoveCampaignModal({
  open,
  campaign,
  loginCustomerId,
  onOpenChange,
  onSubmit,
}: RemoveCampaignModalProps) {
  if (!campaign) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove Campaign</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove the campaign from Google Ads by setting status to REMOVED.
            This action cannot be undone in Google Ads.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
          <p><span className="font-semibold text-slate-600">Campaign Name:</span> {campaign.campaignName}</p>
          <p><span className="font-semibold text-slate-600">Campaign ID:</span> <span className="font-mono">{campaign.campaignId}</span></p>
          <p><span className="font-semibold text-slate-600">Customer ID:</span> <span className="font-mono">{campaign.customerId}</span></p>
          <p><span className="font-semibold text-slate-600">Resource Name:</span> <span className="font-mono break-all">{campaign.resourceName}</span></p>
          <p><span className="font-semibold text-slate-600">Login Customer ID:</span> <span className="font-mono">{loginCustomerId || 'N/A'}</span></p>
          <p><span className="font-semibold text-slate-600">API Method:</span> CampaignService.MutateCampaigns</p>
          <p><span className="font-semibold text-slate-600">Operation:</span> remove</p>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-[#DC2626] hover:bg-red-700"
            disabled={!loginCustomerId}
            onClick={() =>
              onSubmit({
                customerId: campaign.customerId,
                loginCustomerId,
                resourceName: campaign.resourceName,
                confirm: true,
              })
            }
          >
            Remove Campaign
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
