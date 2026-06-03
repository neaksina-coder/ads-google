import { 
  Megaphone, 
  BarChart2, 
  Users, 
  Settings2, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle,
  Lock,
  FileText,
  Eye,
  Activity,
  Globe,
  Server
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';

const features = [
  { icon: Users, title: 'Account Creation & Management', desc: 'Create and manage Google Ads client accounts under your manager account with streamlined workflows.' },
  { icon: Settings2, title: 'Campaign Creation & Management', desc: 'Build search campaigns with full wizard — ad groups, keywords, and responsive ads.' },
  { icon: BarChart2, title: 'Reporting & Analytics', desc: 'Pull account, campaign, ad group, keyword, and search term reports via GAQL.' },
  { icon: ShieldCheck, title: 'Compliance & Audit Logs', desc: 'Full audit log of every API call. Test mode guard enforced. User confirmation required for mutations.' },
  { icon: Megaphone, title: 'Secure Google OAuth', desc: 'Secure sign-in with Google, scoped to Google Ads. Refresh tokens encrypted at rest.' },
];

const supportedFeatures = [
  'Account creation under manager accounts',
  'Client account management',
  'Search campaign creation wizard',
  'Ad group and keyword management',
  'Responsive search ads',
  'Campaign performance reports',
  'Search term reports',
  'Budget and bidding management',
];

const complianceFeatures = [
  { icon: Lock, title: 'Encrypted Token Storage', desc: 'All Google OAuth refresh tokens are encrypted at rest using industry-standard encryption.' },
  { icon: Eye, title: 'User Confirmation Required', desc: 'Every mutate action requires explicit user confirmation before sending API requests.' },
  { icon: FileText, title: 'Complete API Logging', desc: 'Every API request and response is logged for compliance, debugging, and audit purposes.' },
  { icon: ShieldCheck, title: 'Test Mode Operation', desc: 'Currently operating in Google Ads API test mode while Basic Access approval is pending.' },
];

export function Home() {
  return (
    <PublicLayout 
      title="AdsFlow — Google Ads API Management Dashboard"
      description="Create, manage, and report Google Ads campaigns from one secure dashboard. Built for advertisers and account managers."
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-slate-50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-4xl mx-auto">
            {/* Status Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700 mb-8">
              <span className="flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Website Live · Test Mode Active · Google Ads API Connected
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
              AdsFlow —{' '}
              <span className="text-[#2563EB]">Google Ads API</span>{' '}
              Management Dashboard
            </h1>
            
            <p className="text-xl text-slate-600 mb-4 max-w-2xl mx-auto leading-relaxed">
              Create, manage, and report Google Ads campaigns from one secure dashboard.
            </p>
            
            <p className="text-base text-slate-500 mb-10 max-w-2xl mx-auto">
              Built for advertisers and account managers who need streamlined workflows, 
              comprehensive reporting, and secure API access.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/login">
                <Button
                  size="lg"
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 h-12 text-base"
                >
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/demo">
                <Button
                  size="lg"
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 h-12 text-base"
                >
                  View Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button
                  variant="outline"
                  size="lg"
                  className="px-8 h-12 text-base border-slate-300"
                >
                  Contact Us
                </Button>
              </Link>
            </div>

            {/* Status Indicators */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-500" />
                <span>Website: <span className="text-emerald-600 font-medium">Live</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-500" />
                <span>Application: <span className="text-amber-600 font-medium">Test Mode</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-blue-500" />
                <span>Google Ads API: <span className="text-blue-600 font-medium">Test Account Access</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Ad Pilot Does */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">What AdsFlow Does</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              A comprehensive Google Ads API management platform designed for efficiency, 
              compliance, and scale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                    <Icon className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2 text-lg">{title}</h3>
                  <p className="text-slate-600 leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Google Ads API Features */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">
                Supported Google Ads API Features
              </h2>
              <p className="text-lg text-slate-600 mb-8">
                AdsFlow integrates with the Google Ads API to provide comprehensive 
                campaign management capabilities. All features are available in test 
                mode for development and evaluation.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-800">
                  <strong>Note:</strong> AdsFlow is currently operating in Google Ads API 
                  test mode while Basic Access approval is pending. Production access 
                  requires Google Ads API Basic or Standard Access approval.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {supportedFeatures.map((feature) => (
                <div key={feature} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-200">
                  <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-700 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Test Mode Safety */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Test Mode Safety</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              We prioritize safety and compliance in every aspect of our platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {complianceFeatures.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="border-slate-200">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50">
                    <Icon className="h-6 w-6 text-slate-700" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Advertisers Use Ad Pilot */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Advertisers Use AdsFlow</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                <ShieldCheck className="h-8 w-8 text-[#2563EB]" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2 text-lg">Compliance First</h3>
              <p className="text-slate-600">
                Built with Google Ads API compliance requirements in mind. 
                Audit logs, user confirmation, and secure token handling.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                <Settings2 className="h-8 w-8 text-[#2563EB]" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2 text-lg">Streamlined Workflows</h3>
              <p className="text-slate-600">
                Simplified campaign creation and management workflows 
                designed for efficiency and scale.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                <BarChart2 className="h-8 w-8 text-[#2563EB]" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2 text-lg">Comprehensive Reporting</h3>
              <p className="text-slate-600">
                Access detailed reports and analytics directly from the Google Ads API 
                for data-driven decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance & Data Protection */}
      <section className="py-20 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Compliance & Data Protection</h2>
              <p className="text-slate-400 text-lg mb-6">
                AdsFlow is built with security and compliance at its core. 
                We adhere to Google&apos;s API Services User Data Policy and implement 
                industry best practices for data protection.
              </p>
              <ul className="space-y-3 text-slate-300">
                <li className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  Google OAuth 2.0 with restricted scopes
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  AES-256 encryption for refresh tokens
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  Complete API request/response logging
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  User confirmation for all mutate operations
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  No sale or sharing of user data
                </li>
              </ul>
              <div className="mt-8">
                <Link to="/demo">
                  <Button
                    variant="outline"
                    className="border-slate-600 text-white hover:bg-slate-800"
                  >
                    View Compliance Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
              <h3 className="font-semibold mb-6 text-xl">Current Status</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-slate-700">
                  <span className="text-slate-400">Website Status</span>
                  <span className="text-emerald-400 font-medium">Live</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-slate-700">
                  <span className="text-slate-400">Application Mode</span>
                  <span className="text-amber-400 font-medium">Test Mode</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-slate-700">
                  <span className="text-slate-400">Google Ads API Access</span>
                  <span className="text-blue-400 font-medium">Test Account Only</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-slate-400">Basic Access Status</span>
                  <span className="text-slate-300 font-medium">Pending Approval</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Get in Touch</h2>
            <p className="text-lg text-slate-600 mb-8">
            Have questions about AdsFlow or Google Ads API integration? 
            We&apos;re here to help.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 h-12 text-base"
              >
                Contact Us
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a 
              href="mailto:adsflow@neaksina.site"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              adsflow@neaksina.site
            </a>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
