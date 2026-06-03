import { Shield, Lock, Database, Clock, Trash2, Mail, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Separator } from '@/components/ui/separator';

export function Privacy() {
  const effectiveDate = "January 15, 2024";
  const lastUpdated = "May 26, 2026";

  return (
    <PublicLayout 
      title="Privacy Policy — AdsFlow"
      description="AdsFlow Privacy Policy - Learn how we collect, use, and protect your data when using our Google Ads API management dashboard."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700 mb-8">
              <Shield className="h-4 w-4" />
              Your Data Matters
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              Privacy Policy
            </h1>
            <p className="text-xl text-slate-600">
              Last updated: {lastUpdated}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card className="border-slate-200">
            <CardContent className="p-8 space-y-12">
              {/* Introduction */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Introduction</h2>
                <p className="text-slate-600 leading-relaxed">
                  AdsFlow (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. 
                  This Privacy Policy explains how we collect, use, disclose, and safeguard 
                  your information when you use our Google Ads API management dashboard 
                  (the &quot;Service&quot;).
                </p>
              </div>

              <Separator />

              {/* Data We Collect */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Database className="h-6 w-6 text-[#2563EB]" />
                  What Data We Collect
                </h2>
                <p className="text-slate-600 mb-6">
                  When you use AdsFlow, we collect the following information:
                </p>
                <ul className="space-y-4">
                  <li className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-1">Google Account Email</h3>
                    <p className="text-sm text-slate-600">
                      Your Google account email address used for authentication and account identification.
                    </p>
                  </li>
                  <li className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-1">Google OAuth Profile Information</h3>
                    <p className="text-sm text-slate-600">
                      Basic profile information provided by Google OAuth, including your name and profile picture.
                    </p>
                  </li>
                  <li className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-1">Google Ads Customer IDs</h3>
                    <p className="text-sm text-slate-600">
                      The Google Ads customer IDs for accounts you connect and manage through our Service.
                    </p>
                  </li>
                  <li className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-1">Google Ads API Request Logs</h3>
                    <p className="text-sm text-slate-600">
                      Records of API requests made through our platform, including timestamps, 
                      operation types, and response statuses for compliance and debugging purposes.
                    </p>
                  </li>
                  <li className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-1">Campaign, Account, and Report Data</h3>
                    <p className="text-sm text-slate-600">
                      Data retrieved from Google Ads API necessary to operate the Service, 
                      including campaign details, performance metrics, and keyword data.
                    </p>
                  </li>
                </ul>
              </div>

              <Separator />

              {/* How We Use Data */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">How We Use Your Data</h2>
                <p className="text-slate-600 mb-6">
                  We use the collected data for the following purposes:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Authentication</h3>
                    <p className="text-sm text-slate-600">
                      To verify your identity and provide secure access to the Service.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Account Connection</h3>
                    <p className="text-sm text-slate-600">
                      To connect and manage your Google Ads accounts through the API.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Campaign Management</h3>
                    <p className="text-sm text-slate-600">
                      To create, update, and manage your Google Ads campaigns as you instruct.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Reporting</h3>
                    <p className="text-sm text-slate-600">
                      To retrieve and display performance reports and analytics.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-4 sm:col-span-2">
                    <h3 className="font-semibold text-slate-900 mb-2">Compliance Logging</h3>
                    <p className="text-sm text-slate-600">
                      To maintain audit trails required for Google Ads API compliance and to debug issues.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Google OAuth Data */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Google OAuth Data Usage</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  AdsFlow uses Google OAuth 2.0 for authentication. When you sign in with Google:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside mb-4">
                  <li>We request only the necessary scopes for Google Ads API access</li>
                  <li>We do not access your Gmail, Google Drive, or other Google services</li>
                  <li>We comply with the Google API Services User Data Policy</li>
                </ul>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Google API Services User Data Policy:</strong>{' '}
                    AdsFlow&apos;s use and transfer of information received from Google APIs 
                    adheres to{' '}
                    <a 
                      href="https://developers.google.com/terms/api-services-user-data-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline inline-flex items-center gap-1"
                    >
                      Google API Services User Data Policy
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    , including the Limited Use requirements.
                  </p>
                </div>
              </div>

              <Separator />

              {/* Google Ads API Data */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Google Ads API Data Usage</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  AdsFlow operates through the Google Ads API. All data retrieved from 
                  your Google Ads accounts is:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Used solely to provide the Service functionality you request</li>
                  <li>Not used for advertising purposes</li>
                  <li>Not used to build user profiles for unrelated purposes</li>
                  <li>Only accessed when you are actively using the Service</li>
                </ul>
              </div>

              <Separator />

              {/* Token Handling */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Lock className="h-6 w-6 text-[#2563EB]" />
                  Token Handling & Security
                </h2>
                <div className="space-y-4">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Encryption at Rest</h3>
                    <p className="text-sm text-slate-600">
                      All Google OAuth refresh tokens are encrypted using AES-256 encryption 
                      before being stored in our database.
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">No Token Sale</h3>
                    <p className="text-sm text-slate-600">
                      We do not sell, rent, or transfer your OAuth tokens to any third party.
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900 mb-2">Authorized Use Only</h3>
                    <p className="text-sm text-slate-600">
                      Tokens are used exclusively to access Google Ads accounts you have 
                      authorized and for the purposes you explicitly request.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Data Sharing */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Data Sharing</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We do not sell your personal data. We may share data only in the following circumstances:
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="h-2 w-2 rounded-full bg-[#2563EB] mt-2" />
                    <div>
                      <span className="font-medium text-slate-900">Service Providers:</span>{' '}
                      <span className="text-slate-600">
                        With trusted third-party service providers necessary to operate 
                        the Service (e.g., hosting providers), under strict confidentiality agreements.
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-2 w-2 rounded-full bg-[#2563EB] mt-2" />
                    <div>
                      <span className="font-medium text-slate-900">Legal Requirements:</span>{' '}
                      <span className="text-slate-600">
                        When required by law, subpoena, or court order.
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-2 w-2 rounded-full bg-[#2563EB] mt-2" />
                    <div>
                      <span className="font-medium text-slate-900">Business Transfers:</span>{' '}
                      <span className="text-slate-600">
                        In connection with a merger, acquisition, or sale of assets, 
                        with notice to users.
                      </span>
                    </div>
                  </li>
                </ul>
                <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <p className="text-sm text-emerald-800">
                    <strong>We do not:</strong> Sell your personal data, share data with 
                    advertisers, or use your data for unrelated marketing purposes.
                  </p>
                </div>
              </div>

              <Separator />

              {/* Data Retention */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Clock className="h-6 w-6 text-[#2563EB]" />
                  Data Retention
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  We retain your data for as long as your account is active or as needed 
                  to provide you with the Service. API request logs are retained for 
                  compliance purposes for a period of 2 years. When you delete your account, 
                  we will delete or anonymize your personal data within 30 days, except 
                  where retention is required by law.
                </p>
              </div>

              <Separator />

              {/* User Deletion */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Trash2 className="h-6 w-6 text-[#2563EB]" />
                  User Deletion Requests
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  You may request deletion of your account and associated data at any time. 
                  To request deletion:
                </p>
                <ol className="space-y-2 text-slate-600 list-decimal list-inside mb-4">
                  <li>Email us at adsflow@neaksina.site with the subject &quot;Data Deletion Request&quot;</li>
                  <li>Include the email address associated with your AdsFlow account</li>
                  <li>We will confirm receipt and process your request within 30 days</li>
                </ol>
                <p className="text-slate-600 text-sm">
                  Upon deletion, all your personal data, OAuth tokens, and Google Ads 
                  connection data will be permanently removed from our systems.
                </p>
              </div>

              <Separator />

              {/* Security Measures */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Security Measures</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We implement industry-standard security measures to protect your data:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>HTTPS/TLS encryption for all data transmission</li>
                  <li>AES-256 encryption for stored OAuth tokens</li>
                  <li>Secure session management with httpOnly cookies</li>
                  <li>Regular security audits and monitoring</li>
                  <li>Access controls and authentication requirements</li>
                </ul>
              </div>

              <Separator />

              {/* Contact */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Mail className="h-6 w-6 text-[#2563EB]" />
                  Contact Us
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  If you have any questions about this Privacy Policy or our data practices, 
                  please contact us:
                </p>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-700">
                    <span className="font-medium">Email:</span>{' '}
                    <a 
                      href="mailto:adsflow@neaksina.site" 
                      className="text-[#2563EB] hover:underline"
                    >
                      adsflow@neaksina.site
                    </a>
                  </p>
                  <p className="text-slate-700 mt-2">
                    <span className="font-medium">Website:</span>{' '}
                    <a 
                      href="https://neaksina.site" 
                      className="text-[#2563EB] hover:underline"
                    >
                      https://neaksina.site/
                    </a>
                  </p>
                </div>
              </div>

              <Separator />

              {/* Effective Date */}
              <div className="text-center pt-4">
                <p className="text-slate-500">
                  This Privacy Policy is effective as of {effectiveDate}.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
