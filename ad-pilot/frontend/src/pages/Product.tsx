import {
  Users,
  Settings2,
  BarChart2,
  CheckCircle,
  ArrowRight,
  Shield,
  AlertTriangle,
  Lock,
  Megaphone,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';

const modules = [
  {
    icon: Users,
    title: 'Account Creation',
    description: 'Streamlined Google Ads client account creation under your manager account.',
    features: [
      'Create new client accounts via API',
      'Automated account setup workflows',
      'Manager account linking',
      'Account hierarchy management',
      'Billing setup assistance',
    ],
  },
  {
    icon: Settings2,
    title: 'Account Management',
    description: 'Comprehensive tools for managing multiple Google Ads accounts efficiently.',
    features: [
      'Multi-account dashboard',
      'Account performance overview',
      'User access management',
      'Account status monitoring',
      'Budget and billing tracking',
    ],
  },
  {
    icon: Megaphone,
    title: 'Campaign Creation',
    description: 'Step-by-step wizard for building complete Google Ads campaigns.',
    features: [
      'Search campaign wizard',
      'Ad group structure setup',
      'Keyword research integration',
      'Responsive search ad creation',
      'Budget and bidding configuration',
    ],
  },
  {
    icon: TrendingUp,
    title: 'Campaign Management',
    description: 'Ongoing campaign optimization and management tools.',
    features: [
      'Campaign performance monitoring',
      'Bid adjustment tools',
      'Ad scheduling management',
      'Negative keyword management',
      'A/B testing support',
    ],
  },
  {
    icon: BarChart2,
    title: 'Reporting',
    description: 'Comprehensive reporting via Google Ads Query Language (GAQL).',
    features: [
      'Account-level reports',
      'Campaign performance reports',
      'Ad group analytics',
      'Keyword performance data',
      'Search term analysis',
    ],
  },
];

export function Product() {
  return (
    <PublicLayout 
      title="Product — AdsFlow"
      description="Explore AdsFlow's Google Ads API management modules: Account Creation, Campaign Management, and Reporting."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              Google Ads API{' '}
              <span className="text-[#2563EB]">Management Modules</span>
            </h1>
            <p className="text-xl text-slate-600 mb-6">
              Comprehensive tools for account creation, campaign management, 
              and reporting through the Google Ads API.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm text-amber-800">
                    <strong>Test Mode Only:</strong> The current version of AdsFlow 
                    supports Google Ads API test mode while Basic Access approval is pending. 
                    Production access requires Google Ads API Basic or Standard Access approval.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/demo">
                <Button
                  size="lg"
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8"
                >
                  View Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="px-8">
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Product Modules</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Five core modules designed to streamline your Google Ads management workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map(({ icon: Icon, title, description, features }) => (
              <Card key={title} className="border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all h-full">
                <CardHeader className="pb-4">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                    <Icon className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <CardTitle className="text-xl">{title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-slate-600 mb-4">{description}</p>
                  <ul className="space-y-2">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Safety & Confirmation */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">
                Safety Features & User Confirmation
              </h2>
              <p className="text-lg text-slate-600 mb-6">
                AdsFlow prioritizes safety and compliance. Every mutate action 
                requires explicit user confirmation before sending API requests.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 flex-shrink-0">
                    <Lock className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Encrypted Tokens</h3>
                    <p className="text-slate-600 text-sm">
                      All Google OAuth refresh tokens are encrypted at rest using AES-256 encryption.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 flex-shrink-0">
                    <Shield className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">User Confirmation</h3>
                    <p className="text-slate-600 text-sm">
                      Every create, update, or delete action requires explicit user confirmation.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Complete Audit Trail</h3>
                    <p className="text-slate-600 text-sm">
                      Every API request and response is logged for compliance and debugging.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-lg mb-6">Before Any Mutate Action:</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] font-semibold text-sm">
                    1
                  </div>
                  <span className="text-slate-700">User initiates action</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] font-semibold text-sm">
                    2
                  </div>
                  <span className="text-slate-700">System displays confirmation dialog</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] font-semibold text-sm">
                    3
                  </div>
                  <span className="text-slate-700">User confirms action</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] font-semibold text-sm">
                    4
                  </div>
                  <span className="text-slate-700">API request is logged</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] font-semibold text-sm">
                    5
                  </div>
                  <span className="text-slate-700">Request sent to Google Ads API</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Explore?</h2>
              <p className="text-slate-400 text-lg mb-8">
            View our interactive demo to see how AdsFlow can streamline your 
            Google Ads management workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/demo">
              <Button
                size="lg"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8"
              >
                View Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button
                variant="outline"
                size="lg"
                className="border-slate-600 bg-transparent text-white hover:bg-slate-800 px-8"
              >
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
