import { 
  LayoutDashboard,
  Users,
  Megaphone,
  BarChart2,
  FileText,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Radio,
  ArrowRight,
  ExternalLink,
  Lock,
  Eye,
  Database,
  CheckSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Separator } from '@/components/ui/separator';
import { googleAuthStartUrl } from '@/lib/auth';

const complianceChecklist = [
  { label: 'Test Mode Active', status: 'complete', desc: 'All operations use test accounts' },
  { label: 'OAuth 2.0 Implementation', status: 'complete', desc: 'Secure Google authentication' },
  { label: 'Encrypted Token Storage', status: 'complete', desc: 'AES-256 encryption at rest' },
  { label: 'User Confirmation Flow', status: 'complete', desc: 'Required for all mutations' },
  { label: 'API Request Logging', status: 'complete', desc: 'Complete audit trail' },
  { label: 'Privacy Policy Published', status: 'complete', desc: 'Publicly accessible' },
  { label: 'Terms of Service Published', status: 'complete', desc: 'Publicly accessible' },
  { label: 'Contact Information Public', status: 'complete', desc: 'adsflow@neaksina.site' },
  { label: 'Basic Access Approval', status: 'pending', desc: 'Application submitted' },
];

export function Demo() {
  return (
    <PublicLayout 
      title="Demo — AdsFlow"
      description="Interactive product demo showcasing AdsFlow's Google Ads API management dashboard, compliance features, and test mode capabilities."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4 bg-blue-100 text-blue-700 hover:bg-blue-100">
              Interactive Demo
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              AdsFlow{' '}
              <span className="text-[#2563EB]">Product Demo</span>
            </h1>
            <p className="text-xl text-slate-600">
              Explore the dashboard, compliance features, and Google Ads API integration.
            </p>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Dashboard Preview</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              The main dashboard provides an overview of connected accounts, campaigns, and key metrics.
            </p>
          </div>

          {/* Mock Dashboard */}
          <Card className="border-slate-200 overflow-hidden">
                <div className="bg-[#0F172A] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
                  <Radio className="h-4 w-4" />
                </div>
                    <span className="font-semibold">AdsFlow</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400" />
                  Connected
                </span>
                <span>Test User</span>
              </div>
            </div>
            
                <div className="flex">
              {/* Sidebar */}
              <div className="w-64 bg-[#0F172A] text-slate-400 p-4 hidden sm:block">
                <nav className="space-y-1">
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#2563EB]/20 text-white">
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="text-sm">Dashboard</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5">
                    <Users className="h-4 w-4" />
                    <span className="text-sm">Accounts</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5">
                    <Megaphone className="h-4 w-4" />
                    <span className="text-sm">Campaigns</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5">
                    <BarChart2 className="h-4 w-4" />
                    <span className="text-sm">Reports</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm">API Logs</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="text-sm">Compliance</span>
                  </div>
                </nav>
              </div>

              {/* Main Content */}
              <div className="flex-1 bg-[#F8FAFC] p-6">
                {/* Test Mode Banner */}
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-800">Test Mode Active</p>
                    <p className="text-sm text-amber-700">
                      Developer token has test account access only. Production access requires Basic Access approval.
                    </p>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm text-slate-600">Manager Account</p>
                      <p className="text-lg font-semibold text-slate-900">1234567890</p>
                      <Badge variant="outline" className="mt-2 text-xs">Test Account</Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm text-slate-600">Client Accounts</p>
                      <p className="text-lg font-semibold text-slate-900">3 Connected</p>
                      <Badge variant="outline" className="mt-2 text-xs">Test Mode</Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm text-slate-600">Active Campaigns</p>
                      <p className="text-lg font-semibold text-slate-900">5 Campaigns</p>
                      <Badge variant="outline" className="mt-2 text-xs">Test Data</Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm text-slate-600">API Requests (24h)</p>
                      <p className="text-lg font-semibold text-slate-900">127 Requests</p>
                      <Badge variant="outline" className="mt-2 text-xs">Logged</Badge>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recent API Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                          <span className="text-sm">Campaign.create</span>
                        </div>
                        <span className="text-xs text-slate-500">2 minutes ago</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                          <span className="text-sm">AdGroup.mutate</span>
                        </div>
                        <span className="text-xs text-slate-500">15 minutes ago</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                          <span className="text-sm">Campaign.update</span>
                        </div>
                        <span className="text-xs text-slate-500">1 hour ago</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Feature Screenshots */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Feature Highlights</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Campaign Creation Wizard */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Megaphone className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle>Campaign Creation Wizard</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-100 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-slate-600">Step 1: Campaign Settings</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-slate-600">Step 2: Ad Groups</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="h-4 w-4 rounded-full border-2 border-blue-500" />
                    <span className="text-slate-900 font-medium">Step 3: Keywords</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="h-4 w-4 rounded-full border-2 border-slate-300" />
                    <span className="text-slate-400">Step 4: Responsive Ads</span>
                  </div>
                  <Separator />
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs text-amber-800 flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3" />
                      User confirmation required before API submission
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reporting Table */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <BarChart2 className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle>Reporting & Analytics</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-100 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-slate-700">Campaign Report</span>
                    <Badge variant="outline" className="text-xs">GAQL Query</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm py-1 border-b border-slate-200">
                      <span className="text-slate-600">Test Campaign 1</span>
                      <span className="text-slate-900">1,234 impressions</span>
                    </div>
                    <div className="flex justify-between text-sm py-1 border-b border-slate-200">
                      <span className="text-slate-600">Test Campaign 2</span>
                      <span className="text-slate-900">567 impressions</span>
                    </div>
                    <div className="flex justify-between text-sm py-1">
                      <span className="text-slate-600">Test Campaign 3</span>
                      <span className="text-slate-900">890 impressions</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Management */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Users className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle>Account Management</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-100 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm py-2 border-b border-slate-200">
                    <span className="text-slate-700">Daiki test acc api</span>
                    <Badge variant="outline" className="text-xs">ENABLED</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm py-2 border-b border-slate-200">
                    <span className="text-slate-700">Software Test MCC Child</span>
                    <Badge variant="outline" className="text-xs">PAUSED</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm py-2">
                    <span className="text-slate-700">Sandbox Client</span>
                    <Badge variant="outline" className="text-xs">ENABLED</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* API Logs */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <FileText className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle>API Logs</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs text-slate-300 overflow-hidden">
                  <div className="space-y-1">
                    <p><span className="text-emerald-400">[2024-01-15 10:23:45]</span> CampaignService.mutate</p>
                    <p className="pl-4 text-slate-500">customer_id: 1234567890</p>
                    <p className="pl-4 text-slate-500">operation: CREATE</p>
                    <p className="pl-4 text-emerald-400">status: SUCCESS</p>
                    <p><span className="text-emerald-400">[2024-01-15 10:24:12]</span> AdGroupService.mutate</p>
                    <p className="pl-4 text-slate-500">customer_id: 1234567890</p>
                    <p className="pl-4 text-slate-500">operation: UPDATE</p>
                    <p className="pl-4 text-emerald-400">status: SUCCESS</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Google Ads API Compliance</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              AdsFlow is built with compliance at its core. Every feature is designed 
              to meet Google Ads API requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Test Mode Info */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  </div>
                  <CardTitle className="text-lg">Test Mode Operation</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 text-sm">
                  AdsFlow currently operates in Google Ads API test mode while 
                  Basic Access approval is pending.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">Test account access only</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">No production data affected</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">Full functionality available</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* OAuth Info */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Lock className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle className="text-lg">OAuth 2.0 & Security</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 text-sm">
                  Secure authentication with Google OAuth 2.0 and encrypted token storage.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">Google OAuth 2.0 flow</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">AES-256 encrypted tokens</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">Restricted API scopes</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Audit Logs */}
            <Card className="border-slate-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Eye className="h-5 w-5 text-[#2563EB]" />
                  </div>
                  <CardTitle className="text-lg">Audit & Logging</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 text-sm">
                  Complete audit trail of all API requests with user confirmation tracking.
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">All API requests logged</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">User confirmation recorded</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">Response tracking enabled</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Compliance Checklist */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Compliance Checklist</h2>
            <p className="text-slate-600">
              Status of Google Ads API compliance requirements for Basic Access application.
            </p>
          </div>

          <Card className="border-slate-200">
            <CardContent className="p-6">
              <div className="space-y-4">
                {complianceChecklist.map((item) => (
                  <div 
                    key={item.label} 
                    className="flex items-start justify-between py-3 border-b border-slate-100 last:border-0"
                  >
                    <div className="flex items-start gap-3">
                      {item.status === 'complete' ? (
                        <CheckSquare className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <div className="h-5 w-5 rounded border-2 border-amber-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className={`font-medium ${item.status === 'complete' ? 'text-slate-900' : 'text-slate-700'}`}>
                          {item.label}
                        </p>
                        <p className="text-sm text-slate-500">{item.desc}</p>
                      </div>
                    </div>
                    <Badge 
                      className={item.status === 'complete' 
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' 
                        : 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                      }
                    >
                      {item.status === 'complete' ? 'Complete' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-slate-400 text-lg mb-8">
            Sign in with your Google account to explore the dashboard in test mode.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={googleAuthStartUrl()}>
              <Button
                size="lg"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8"
              >
                Sign In with Google
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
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
          <p className="text-xs text-slate-500 mt-6">
            Requires Google Ads test account.{' '}
            <a 
              href="https://developers.google.com/google-ads/api/docs/first-call/test-accounts" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
            >
              Learn about test accounts
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
