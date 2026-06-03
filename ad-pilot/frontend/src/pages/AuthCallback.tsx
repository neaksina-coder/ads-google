import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { GoogleAdsConfig } from '@/types';

export function AuthCallback() {
  const navigate = useNavigate();

  const { data: config, isLoading } = useQuery<GoogleAdsConfig | null>({
    queryKey: ['ads-config'],
    queryFn: async () => {
      const res = await api.get<GoogleAdsConfig | null>('/google-ads/config');
      return res.data;
    },
    retry: false,
  });

  useEffect(() => {
    if (isLoading) return;
    if (config) {
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/onboarding', { replace: true });
    }
  }, [config, isLoading, navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="text-center space-y-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        <p className="text-muted-foreground text-sm">Completing sign-in…</p>
      </div>
    </div>
  );
}
