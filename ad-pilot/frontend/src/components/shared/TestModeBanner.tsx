import { AlertTriangle } from 'lucide-react';

export function TestModeBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-white text-xs font-semibold tracking-wide">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      <span>
        TEST MODE ACTIVE — Google Ads Developer Token is test-only. Only test accounts accessible. No real data.
      </span>
    </div>
  );
}
