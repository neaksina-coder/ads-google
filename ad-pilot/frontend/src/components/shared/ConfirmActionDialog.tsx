import { ReactNode, useState } from 'react';
import { Copy, Check, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ConfirmActionDialogProps {
  open: boolean;
  title: string;
  description?: string;
  actionType?: string;
  customerId?: string;
  payload?: Record<string, unknown>;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button onClick={copy} className="ml-1.5 text-slate-400 hover:text-slate-600 transition-colors">
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

export function ConfirmActionDialog({
  open,
  title,
  description,
  actionType,
  customerId,
  payload,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmActionDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            {destructive && (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </div>
            )}
            <AlertDialogTitle>{title}</AlertDialogTitle>
          </div>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>

        {(actionType || customerId || payload) && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            {actionType && (
              <div className="space-y-1">
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wide">Action</span>
                <span className="block font-mono text-xs bg-white border border-slate-200 px-2 py-1 rounded-lg text-slate-700 break-all">
                  {actionType}
                </span>
              </div>
            )}
            {customerId && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wide">Customer ID</span>
                <div className="flex items-center">
                  <span className="font-mono text-xs bg-white border border-slate-200 px-2 py-1 rounded-lg text-slate-700">
                    {customerId}
                  </span>
                  <CopyButton value={customerId} />
                </div>
              </div>
            )}
            {payload && Object.keys(payload).length > 0 && (
              <div>
                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Payload</p>
                <pre className="text-xs font-mono bg-white border border-slate-200 rounded-lg p-3 overflow-x-auto text-slate-700 whitespace-pre-wrap">
                  {JSON.stringify(payload, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </AlertDialogCancel>
          <Button
            onClick={onConfirm}
            disabled={loading}
            variant={destructive ? 'destructive' : 'default'}
            className={cn(loading && 'opacity-70 cursor-not-allowed')}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing…
              </span>
            ) : (
              confirmLabel
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
