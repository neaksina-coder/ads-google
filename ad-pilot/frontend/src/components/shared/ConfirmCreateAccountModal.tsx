import { useState } from 'react';
import { AlertTriangle, Copy, Check, Building2, Globe, Coins, User, Server, Code2, Shield } from 'lucide-react';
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

interface ConfirmCreateAccountModalProps {
  open: boolean;
  accountName: string;
  currency: string;
  timezone: string;
  loginCustomerId: string | null;
  managerCustomerId: string;
  apiMethod?: string;
  mode?: 'TEST' | 'PRODUCTION';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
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

export function ConfirmCreateAccountModal({
  open,
  accountName,
  currency,
  timezone,
  loginCustomerId,
  managerCustomerId,
  apiMethod = 'CustomerService.CreateCustomerClient',
  mode = 'TEST',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmCreateAccountModalProps) {
  const isTestMode = mode === 'TEST';
  const effectiveLoginId = loginCustomerId || managerCustomerId;

  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <AlertDialogTitle>Confirm Test Account Creation</AlertDialogTitle>
              <AlertDialogDescription className="mt-1">
                You are about to create a <strong>TEST</strong> client account under manager customer ID{' '}
                <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">{managerCustomerId}</code>.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {/* Warning Box */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4">
          <p className="text-sm text-amber-800">
            This account will <strong>not serve real ads</strong>, will <strong>not use billing</strong>, and is{' '}
            <strong>only for Google Ads API testing</strong>.
          </p>
        </div>

        {/* Summary Section */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account Summary</h4>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Building2 className="h-4 w-4 text-slate-400" />
                Account Name
              </div>
              <span className="text-sm font-medium text-slate-900">{accountName}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Coins className="h-4 w-4 text-slate-400" />
                Currency
              </div>
              <span className="text-sm font-medium text-slate-900">{currency}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Globe className="h-4 w-4 text-slate-400" />
                Timezone
              </div>
              <span className="text-sm font-medium text-slate-900">{timezone}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <User className="h-4 w-4 text-slate-400" />
                Login Customer ID
              </div>
              <div className="flex items-center">
                <code className="text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-700">
                  {effectiveLoginId}
                </code>
                <CopyButton value={effectiveLoginId} />
              </div>
            </div>
          </div>
        </div>

        {/* API Details Section */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">API Details</h4>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Code2 className="h-4 w-4 text-slate-400" />
                API Method
              </div>
              <code className="text-xs font-mono bg-slate-100 border border-slate-200 px-2 py-1 rounded text-slate-700">
                {apiMethod}
              </code>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Server className="h-4 w-4 text-slate-400" />
                Manager ID
              </div>
              <code className="text-xs font-mono bg-slate-100 border border-slate-200 px-2 py-1 rounded text-slate-700">
                {managerCustomerId}
              </code>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Shield className="h-4 w-4 text-slate-400" />
                Mode
              </div>
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  isTestMode
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                {mode}
              </span>
            </div>
          </div>
        </div>

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel onClick={onCancel} disabled={loading}>
            Cancel
          </AlertDialogCancel>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'bg-amber-600 hover:bg-amber-700 text-white',
              loading && 'opacity-70 cursor-not-allowed'
            )}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating Test Account…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Confirm Create Test Account
              </span>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
