import { AlertTriangle } from 'lucide-react';

export function TestModeBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-red-600 px-4 py-2 text-white text-sm font-semibold">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>TEST MODE — Google Ads test accounts only. Real production accounts are not accessible.</span>
    </div>
  );
}
