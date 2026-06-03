import { CheckCircle2, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface SuccessAccountCardProps {
  customerId: string;
  resourceName: string;
  apiMethod?: string;
  mode?: 'TEST' | 'PRODUCTION';
  onViewAccount?: () => void;
  onCreateAnother?: () => void;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button
      onClick={copy}
      className="ml-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 transition-colors"
      title={`Copy ${label}`}
    >
      {copied ? (
        <>
          <CheckCircle2 className="h-3 w-3 text-green-600" />
          <span className="text-green-600">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export function SuccessAccountCard({
  customerId,
  resourceName,
  apiMethod = 'CustomerService.CreateCustomerClient',
  mode = 'TEST',
  onViewAccount,
  onCreateAnother,
}: SuccessAccountCardProps) {
  const isTestMode = mode === 'TEST';

  return (
    <div className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50/50 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 border border-green-200 shrink-0">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-green-900">
            Account Created Successfully
          </h3>
          <p className="text-sm text-green-700 mt-1">
            The test client account has been created under your manager account.
          </p>
        </div>
        <span
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
            isTestMode
              ? 'bg-amber-100 text-amber-700 border-amber-200'
              : 'bg-green-100 text-green-700 border-green-200'
          }`}
        >
          {isTestMode ? 'TEST MODE' : 'PRODUCTION'}
        </span>
      </div>

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white/70 border border-green-100 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
            Created Customer ID
          </div>
          <div className="flex items-center">
            <code className="text-lg font-mono font-semibold text-green-800">
              {customerId}
            </code>
            <CopyButton value={customerId} label="Customer ID" />
          </div>
        </div>

        <div className="bg-white/70 border border-green-100 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
            Resource Name
          </div>
          <div className="flex items-center">
            <code className="text-sm font-mono text-green-800 break-all">
              {resourceName}
            </code>
            <CopyButton value={resourceName} label="Resource Name" />
          </div>
        </div>

        <div className="bg-white/70 border border-green-100 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
            API Method
          </div>
          <code className="text-xs font-mono text-slate-700">
            {apiMethod}
          </code>
        </div>

        <div className="bg-white/70 border border-green-100 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
            Google Ads Console
          </div>
          <a
            href={`https://ads.google.com/aw/overview?ocid=${customerId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-green-700 hover:text-green-800 font-medium"
          >
            View in Google Ads
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Actions */}
      {(onViewAccount || onCreateAnother) && (
        <div className="mt-6 flex items-center gap-3 pt-4 border-t border-green-200">
          {onViewAccount && (
            <Button
              onClick={onViewAccount}
              variant="outline"
              className="border-green-300 text-green-700 hover:bg-green-100 hover:text-green-800"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Account
            </Button>
          )}
          {onCreateAnother && (
            <Button
              onClick={onCreateAnother}
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
            >
              Create Another Account
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
