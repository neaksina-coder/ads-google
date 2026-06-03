import { useState } from 'react';
import { AlertCircle, Copy, Check } from 'lucide-react';

interface ApiErrorCardProps {
  message: string;
  code?: string;
  requestId?: string;
}

export function ApiErrorCard({ message, code, requestId }: ApiErrorCardProps) {
  const [copied, setCopied] = useState(false);

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-red-800">API Error</p>
          {code && (
            <p className="text-xs font-mono text-red-600 mt-1 bg-red-100 inline-block px-2 py-0.5 rounded-md">
              {code}
            </p>
          )}
          <p className="text-sm text-red-700 mt-1">{message}</p>
          {requestId && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-red-500">Request ID:</span>
              <code className="text-xs font-mono text-red-700">{requestId}</code>
              <button
                onClick={() => copyToClipboard(requestId)}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                {copied ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
