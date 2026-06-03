import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, UserCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Button } from '@/components/ui/button';
import { devLoginStartUrl, googleAuthStartUrl } from '@/lib/auth';
import { useAuth } from '@/hooks/useAuth';

export function Login() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const devLoginEnabled = import.meta.env.VITE_ENABLE_DEV_LOGIN === 'true';

  useEffect(() => {
    if (isLoading) return;
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [isLoading, navigate, user]);

  return (
    <PublicLayout
      title="Sign In — AdsFlow"
      description="Sign in to AdsFlow with Google or use the local developer login for testing."
    >
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.14),transparent_35%),linear-gradient(180deg,#f8fafc_0%,#ffffff_100%)]" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700 mb-6">
                <Sparkles className="h-4 w-4" />
                Login entry point
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Sign in to AdsFlow
              </h1>
              <p className="mt-5 max-w-xl text-lg text-slate-600 leading-relaxed">
                Use Google OAuth for the normal flow, or use the local developer login to test the dashboard without leaving your machine.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a href={googleAuthStartUrl()}>
                  <Button size="lg" className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 h-12 text-base sm:w-auto">
                    Continue with Google
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </a>
                {devLoginEnabled && (
                  <a href={devLoginStartUrl()}>
                    <Button variant="outline" size="lg" className="w-full px-8 h-12 text-base sm:w-auto">
                      Use Dev Login
                      <UserCircle2 className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                )}
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Dev login only works when ENABLE_DEV_LOGIN is true on the backend and VITE_ENABLE_DEV_LOGIN is true on the frontend.
              </div>

              <div className="mt-8">
                <Link to="/" className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8]">
                  Back to home
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">What happens next</p>
                <div className="mt-4 space-y-4 text-sm text-slate-600">
                  <div className="flex gap-3">
                    <div className="mt-0.5 h-7 w-7 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center text-xs font-semibold">1</div>
                    <p>You authenticate with Google or sign in locally for development.</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="mt-0.5 h-7 w-7 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center text-xs font-semibold">2</div>
                    <p>The backend creates or loads your user session in MongoDB.</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="mt-0.5 h-7 w-7 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center text-xs font-semibold">3</div>
                    <p>You are redirected into the app dashboard or onboarding flow.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}