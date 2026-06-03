import { Megaphone, BarChart2, Users, Settings2, ShieldCheck, Radio, ArrowRight, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Users, title: 'Account Management', desc: 'Create and manage Google Ads client accounts under your manager account.' },
  { icon: Settings2, title: 'Campaign Management', desc: 'Build search campaigns with full wizard — ad groups, keywords, and responsive ads.' },
  { icon: BarChart2, title: 'Reporting', desc: 'Pull account, campaign, ad group, keyword, and search term reports via GAQL.' },
  { icon: ShieldCheck, title: 'Compliance Ready', desc: 'Full audit log of every API call. Test mode guard enforced. No faked data.' },
  { icon: Megaphone, title: 'Google OAuth', desc: 'Secure sign-in with Google, scoped to Google Ads. Refresh tokens encrypted at rest.' },
];

export function Landing() {
  function handleLogin() {
    window.location.href = '/login';
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      {/* Test mode strip */}
      <div className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-white text-xs font-semibold">
        <AlertTriangle className="h-3.5 w-3.5" />
        TEST MODE ACTIVE — Developer token is test-only. Production access requires Basic Access approval.
      </div>

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Radio className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">AdsFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.href = '/compliance'}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Compliance
          </button>
          <Link to="/login">
            <Button size="sm" className="bg-[#2563EB] hover:bg-[#1D4ED8]">
              Sign in
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-400 mb-6">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Google Ads API · Test Mode Active
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight max-w-3xl leading-tight">
          Google Ads API
          <span className="text-[#2563EB]"> Control Center</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-slate-400 leading-relaxed">
          Create and manage campaigns, pull reports, and audit every API call — all from one professional dashboard.
        </p>
        <div className="mt-10 flex items-center gap-4 flex-wrap justify-center">
          <Link to="/login">
            <Button
              size="lg"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 h-12 text-base"
            >
              Sign in with Google
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <button
            onClick={() => window.location.href = '/compliance'}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            View Compliance Demo
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="mx-auto max-w-5xl w-full px-6 pb-20">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-600 mb-8">What AdsFlow Does</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-white/8 bg-white/4 p-5 hover:border-blue-500/30 hover:bg-white/6 transition-all">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/20">
                <Icon className="h-5 w-5 text-[#2563EB]" />
              </div>
              <h3 className="font-semibold text-white mb-1.5">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-600">
        <span className="text-slate-400 font-medium">AdsFlow</span>
        {' · '}
        <a href="https://neaksina.site" className="hover:text-slate-400">neaksina.site</a>
        {' · '}
        <a href="mailto:adsflow@neaksina.site" className="hover:text-slate-400">adsflow@neaksina.site</a>
        <span className="ml-3">· Google Ads API SaaS Demo — Not affiliated with Google LLC.</span>
      </footer>
    </div>
  );
}
