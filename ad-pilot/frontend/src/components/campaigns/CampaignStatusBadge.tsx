import { Badge } from '@/components/ui/badge';

interface CampaignStatusBadgeProps {
  status: string;
}

export function CampaignStatusBadge({ status }: CampaignStatusBadgeProps) {
  const normalized = status.toUpperCase();

  if (normalized === 'ENABLED') {
    return <Badge variant="success">ENABLED</Badge>;
  }
  if (normalized === 'PAUSED') {
    return <Badge variant="warning">PAUSED</Badge>;
  }
  if (normalized === 'REMOVED') {
    return <Badge variant="destructive">REMOVED</Badge>;
  }

  return <Badge variant="secondary">{normalized || 'UNKNOWN'}</Badge>;
}
