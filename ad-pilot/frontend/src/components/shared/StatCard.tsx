import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: ReactNode;
  icon?: LucideIcon;
  iconColor?: string;
  badge?: ReactNode;
  className?: string;
}

export function StatCard({ title, value, icon: Icon, iconColor = 'text-blue-600', badge, className }: StatCardProps) {
  return (
    <div className={cn('rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">{title}</p>
          <div className="text-lg font-bold text-slate-900 truncate">{value}</div>
          {badge && <div className="mt-2">{badge}</div>}
        </div>
        {Icon && (
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 shrink-0 ml-3', iconColor)}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
