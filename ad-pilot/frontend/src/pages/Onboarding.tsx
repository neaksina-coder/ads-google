import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SectionCard } from '@/components/shared/SectionCard';
import { FormField } from '@/components/shared/FormSection';
import { ApiErrorCard } from '@/components/shared/ApiErrorCard';
import { GoogleAdsConfig } from '@/types';
import { Radio, CheckCircle2 } from 'lucide-react';

export function Onboarding() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [managerCustomerId, setManagerCustomerId] = useState('815-623-9884');
  const [developerTokenStatus, setDeveloperTokenStatus] = useState<'test' | 'explorer' | 'basic' | 'standard'>('test');

  const mutation = useMutation({
    mutationFn: () =>
      api.post<GoogleAdsConfig>('/google-ads/config', {
        managerCustomerId,
        developerTokenStatus,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ads-config'] });
      navigate('/dashboard');
    },
  });

  const error = mutation.error as (Error & { code?: string }) | null;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB]">
            <Radio className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        </div>
        <p className="text-sm text-slate-500">
          Configure your Google Ads test account credentials to get started.
        </p>
      </div>

      {error && <ApiErrorCard message={error.message} code={error.code} />}

      <SectionCard
        title="Google Ads Configuration"
        subtitle="Enter your test manager customer ID. This must be an approved Google Ads test manager account."
      >
        <div className="space-y-4">
          <FormField
            label="Test Manager Customer ID"
            htmlFor="manager"
            required
            hint="Your approved Google Ads test manager account ID."
          >
            <Input
              id="manager"
              placeholder="e.g. 815-623-9884"
              value={managerCustomerId}
              onChange={(e) => setManagerCustomerId(e.target.value)}
              className="h-11"
            />
          </FormField>

          <FormField label="Developer Token Status" required>
            <Select
              value={developerTokenStatus}
              onValueChange={(v) => setDeveloperTokenStatus(v as typeof developerTokenStatus)}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="test">Test Access</SelectItem>
                <SelectItem value="explorer">Explorer Access</SelectItem>
                <SelectItem value="basic">Basic Access</SelectItem>
                <SelectItem value="standard">Standard Access</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <Button
            className="w-full"
            disabled={!managerCustomerId || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving…
              </span>
            ) : (
              <><CheckCircle2 className="h-4 w-4 mr-2" />Save Configuration</>
            )}
          </Button>
        </div>
      </SectionCard>

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
        <strong className="text-slate-700">Note:</strong> Manager Customer ID must be an approved Google Ads test manager account.
        Test mode enforces ALLOWED_TEST_MANAGER_IDS on the backend.
      </div>
    </div>
  );
}
