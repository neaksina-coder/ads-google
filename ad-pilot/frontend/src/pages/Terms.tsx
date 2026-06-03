import { FileText, Scale, AlertTriangle, Ban, Shield, Mail, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Separator } from '@/components/ui/separator';

export function Terms() {
  const effectiveDate = "January 15, 2024";
  const lastUpdated = "May 26, 2026";

  return (
    <PublicLayout 
      title="Terms of Service — AdsFlow"
      description="AdsFlow Terms of Service - Read the terms and conditions for using our Google Ads API management dashboard."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700 mb-8">
              <Scale className="h-4 w-4" />
              Legal Terms
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              Terms of Service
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
              {/* Agreement */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Agreement to Terms</h2>
                <p className="text-slate-600 leading-relaxed">
                  By accessing or using AdsFlow (the &quot;Service&quot;), you agree to be bound by these 
                  Terms of Service. If you do not agree to these terms, please do not use the Service.
                </p>
              </div>

              <Separator />

              {/* Product Description */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <FileText className="h-6 w-6 text-[#2563EB]" />
                  Product Description
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  AdsFlow is a Google Ads API management dashboard that provides the following services:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Google Ads client account creation under manager accounts</li>
                  <li>Account management and performance monitoring</li>
                  <li>Campaign creation with guided wizard workflows</li>
                  <li>Campaign management and optimization tools</li>
                  <li>Reporting and analytics via Google Ads Query Language (GAQL)</li>
                  <li>Keyword planning and research tools</li>
                </ul>
                <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Current Status:</strong> AdsFlow is currently operating in 
                      Google Ads API test mode while Basic Access approval is pending. 
                      Production access requires Google Ads API Basic or Standard Access approval.
                    </span>
                  </p>
                </div>
              </div>

              <Separator />

              {/* Eligibility */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Eligibility</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  To use the Service, you must:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Be at least 18 years of age</li>
                  <li>Have a valid Google account</li>
                  <li>Have a Google Ads manager account (for certain features)</li>
                  <li>Comply with all applicable laws and regulations</li>
                  <li>Comply with Google&apos;s Terms of Service and API policies</li>
                </ul>
              </div>

              <Separator />

              {/* User Responsibilities */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">User Responsibilities</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  As a user of the Service, you are responsible for:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Maintaining the security of your Google account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Ensuring your use of the Service complies with Google Ads policies</li>
                  <li>Verifying all campaign settings before submission</li>
                  <li>Monitoring your Google Ads accounts for unauthorized changes</li>
                  <li>Reporting any security breaches or unauthorized access promptly</li>
                </ul>
              </div>

              <Separator />

              {/* Google Ads Authorization */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Google Ads Account Authorization</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  By using the Service, you authorize AdsFlow to:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Access your Google Ads accounts via the Google Ads API</li>
                  <li>Retrieve account, campaign, and reporting data</li>
                  <li>Execute campaign management operations as you explicitly instruct</li>
                  <li>Store encrypted OAuth tokens for continued access</li>
                </ul>
                <p className="text-slate-600 leading-relaxed mt-4">
                  You may revoke this authorization at any time by disconnecting your account 
                  in the Service or revoking access through your Google Account settings.
                </p>
              </div>

              <Separator />

              {/* Test Mode Limitation */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-500" />
                  Test Mode Limitation
                </h2>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-4">
                  <p className="text-amber-800">
                    <strong>Current Operation:</strong> AdsFlow is currently operating in 
                    Google Ads API test mode only.
                  </p>
                  <ul className="space-y-2 text-amber-800 list-disc list-inside">
                    <li>Only test accounts can be connected and managed</li>
                    <li>No production Google Ads accounts are affected</li>
                    <li>All data is test data for demonstration purposes</li>
                    <li>API operations are limited to test account scopes</li>
                  </ul>
                  <p className="text-amber-800 text-sm">
                    Users acknowledge that production access requires Google Ads API Basic 
                    or Standard Access approval, which is currently pending.
                  </p>
                </div>
              </div>

              <Separator />

              {/* Production Access Limitation */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Production Access Limitation</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Until Google Ads API Basic Access is approved:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>The Service cannot access production Google Ads accounts</li>
                  <li>Campaign creation and management is limited to test accounts</li>
                  <li>Reporting data is limited to test account data</li>
                  <li>Users cannot use the Service for live advertising campaigns</li>
                </ul>
                <p className="text-slate-600 leading-relaxed mt-4">
                  We will notify users when Basic Access is approved and production 
                  functionality becomes available.
                </p>
              </div>

              <Separator />

              {/* No Guarantee */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">No Guarantee of Ad Performance</h2>
                <p className="text-slate-600 leading-relaxed">
                  AdsFlow provides tools for managing Google Ads campaigns but does not 
                  guarantee any specific advertising results, including impressions, clicks, 
                  conversions, or return on ad spend. All campaign performance depends on 
                  factors including but not limited to bidding strategy, targeting, creative 
                  quality, and market conditions.
                </p>
              </div>

              <Separator />

              {/* Prohibited Use */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Ban className="h-6 w-6 text-red-500" />
                  Prohibited Use
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  You may not use the Service to:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Violate any applicable laws or regulations</li>
                  <li>Infringe on the rights of others</li>
                  <li>Attempt to circumvent Google Ads API rate limits or policies</li>
                  <li>Use the Service to scrape data from Google Ads beyond permitted use</li>
                  <li>Share account access credentials with unauthorized parties</li>
                  <li>Use the Service for any illegal, fraudulent, or abusive purpose</li>
                  <li>Reverse engineer or attempt to extract the source code of the Service</li>
                  <li>Interfere with or disrupt the Service or servers</li>
                </ul>
              </div>

              <Separator />

              {/* API Usage Compliance */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Shield className="h-6 w-6 text-[#2563EB]" />
                  API Usage Compliance
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Use of the Service must comply with:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>
                    <a 
                      href="https://developers.google.com/google-ads/api/docs/start"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      Google Ads API Terms and Conditions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://developers.google.com/terms/api-services-user-data-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      Google API Services User Data Policy
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://policies.google.com/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      Google Terms of Service
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                </ul>
                <p className="text-slate-600 leading-relaxed mt-4">
                  AdsFlow implements user confirmation for all mutate operations, 
                  complete API request logging, and encrypted token storage to comply 
                  with Google Ads API requirements.
                </p>
              </div>

              <Separator />

              {/* Suspension and Termination */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Suspension and Termination</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We reserve the right to suspend or terminate your access to the Service at 
                  any time, with or without notice, for any reason, including:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>Violation of these Terms of Service</li>
                  <li>Violation of Google Ads API policies</li>
                  <li>Fraudulent or abusive activity</li>
                  <li>Non-compliance with applicable laws</li>
                  <li>Extended periods of inactivity</li>
                </ul>
                <p className="text-slate-600 leading-relaxed mt-4">
                  Upon termination, your access to the Service will be revoked, and your 
                  stored OAuth tokens will be deleted from our systems.
                </p>
              </div>

              <Separator />

              {/* Limitation of Liability */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Limitation of Liability</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  To the maximum extent permitted by law:
                </p>
                <ul className="space-y-2 text-slate-600 list-disc list-inside">
                  <li>
                    AdsFlow is provided &quot;as is&quot; without warranties of any kind, 
                    express or implied
                  </li>
                  <li>
                    We are not liable for any indirect, incidental, special, consequential, 
                    or punitive damages
                  </li>
                  <li>
                    Our total liability for any claims arising from the Service shall not 
                    exceed the amount you paid us (if any) in the 12 months preceding the claim
                  </li>
                  <li>
                    We are not responsible for any losses related to your Google Ads 
                    account performance or ad spend
                  </li>
                </ul>
              </div>

              <Separator />

              {/* Changes to Terms */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Changes to Terms</h2>
                <p className="text-slate-600 leading-relaxed">
                  We may update these Terms of Service from time to time. We will notify 
                  you of any material changes by posting the new Terms on this page with 
                  an updated effective date. Your continued use of the Service after such 
                  changes constitutes acceptance of the updated Terms.
                </p>
              </div>

              <Separator />

              {/* Contact */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                  <Mail className="h-6 w-6 text-[#2563EB]" />
                  Contact Information
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  If you have any questions about these Terms of Service, please contact us:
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
                  These Terms of Service are effective as of {effectiveDate}.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
