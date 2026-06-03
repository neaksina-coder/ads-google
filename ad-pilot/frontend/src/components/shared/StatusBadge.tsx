import { cn } from '@/lib/utils';

type StatusVariant = 'ENABLED' | 'PAUSED' | 'REMOVED' | 'TEST' | 'MANAGER' | 'CUSTOMER' | 'success' | 'warning' | 'danger' | 'info';

const variantMap: Record<string, string> = {
  ENABLED: 'bg-green-100 text-green-700 border-green-200',
  PAUSED: 'bg-amber-100 text-amber-700 border-amber-200',
  REMOVED: 'bg-red-100 text-red-600 border-red-200',
  TEST: 'bg-amber-50 text-amber-700 border-amber-300 font-bold',
  MANAGER: 'bg-purple-100 text-purple-700 border-purple-200',
  CUSTOMER: 'bg-blue-100 text-blue-700 border-blue-200',
  success: 'bg-green-100 text-green-700 border-green-200',
  warning: 'bg-amber-100 text-amber-700 border-amber-200',
  danger: 'bg-red-100 text-red-700 border-red-200',
  info: 'bg-blue-100 text-blue-700 border-blue-200',
};

interface StatusBadgeProps {
  status: string;
  variant?: StatusVariant;
  className?: string;
}

export function StatusBadge({ status, variant, className }: StatusBadgeProps) {
  const key = variant ?? status;
  const styles = variantMap[key] ?? 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles,
        className
      )}
    >
      {status}
    </span>
  );
}
