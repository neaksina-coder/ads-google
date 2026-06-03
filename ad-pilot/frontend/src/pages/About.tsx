import { Radio, Target, Shield, Users, Globe, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';

export function About() {
  return (
    <PublicLayout 
      title="About — AdsFlow"
      description="Learn about AdsFlow, a Google Ads API management dashboard built for advertisers and account managers."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm text-blue-700 mb-8">
              <Globe className="h-4 w-4" />
              https://neaksina.site/
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              About{' '}
              <span className="text-[#2563EB]">AdsFlow</span>
            </h1>
            <p className="text-xl text-slate-600">
              A software tool built to help advertisers and account managers 
              manage Google Ads through a secure API dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Mission</h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                AdsFlow was created to streamline the complex workflow of managing 
                Google Ads campaigns at scale. We believe that advertisers and account 
                managers deserve better tools—tools that prioritize safety, compliance, 
                and efficiency.
              </p>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                Our platform focuses on safer campaign operations, comprehensive reporting, 
                and streamlined account workflows—all while maintaining 
                strict compliance with Google&apos;s API policies.
              </p>
              <div className="flex items-center gap-2 text-slate-600">
                <span className="font-medium">Contact:</span>
                <a 
                  href="mailto:adsflow@neaksina.site" 
                  className="text-[#2563EB] hover:underline"
                >
                  adsflow@neaksina.site
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-slate-200">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                    <Target className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">Efficiency</h3>
                  <p className="text-sm text-slate-600">Streamlined workflows</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                    <Shield className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">Safety</h3>
                  <p className="text-sm text-slate-600">Compliance-first design</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                    <Users className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">Scale</h3>
                  <p className="text-sm text-slate-600">Multi-account management</p>
                </CardContent>
              </Card>
              <Card className="border-slate-200">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                    <Radio className="h-6 w-6 text-[#2563EB]" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">API Native</h3>
                  <p className="text-sm text-slate-600">Direct Google Ads API</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">What AdsFlow Does</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Comprehensive Google Ads API management for modern advertisers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Account Creation</h3>
                <p className="text-slate-600 text-sm">
                  Create new Google Ads client accounts under your manager account 
                  with streamlined setup workflows.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Account Management</h3>
                <p className="text-slate-600 text-sm">
                  Manage multiple client accounts from a unified dashboard with 
                  performance overviews and status monitoring.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Campaign Creation</h3>
                <p className="text-slate-600 text-sm">
                  Build complete search campaigns with our step-by-step wizard 
                  including ad groups, keywords, and responsive ads.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Campaign Management</h3>
                <p className="text-slate-600 text-sm">
                  Monitor and optimize campaigns with performance tracking, 
                  bid adjustments, and scheduling tools.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Reporting</h3>
                <p className="text-slate-600 text-sm">
                  Pull comprehensive reports via GAQL for accounts, campaigns, 
                  ad groups, keywords, and search terms.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Compliance & Audit</h3>
                <p className="text-slate-600 text-sm">
                  Keep a complete audit trail of API operations with test mode safety controls.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Brand Info */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card className="border-slate-200">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Brand Information</h2>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-3 border-b border-slate-100">
                  <span className="text-slate-500 w-32">Brand Name</span>
                  <span className="font-medium text-slate-900">AdsFlow</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-3 border-b border-slate-100">
                  <span className="text-slate-500 w-32">Domain</span>
                  <a 
                    href="https://neaksina.site" 
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    https://neaksina.site/
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-3 border-b border-slate-100">
                  <span className="text-slate-500 w-32">Contact Email</span>
                  <a 
                    href="mailto:adsflow@neaksina.site" 
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    adsflow@neaksina.site
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-3 border-b border-slate-100">
                  <span className="text-slate-500 w-32">Product</span>
                  <span className="font-medium text-slate-900">
                    Google Ads API Management Dashboard
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-3">
                  <span className="text-slate-500 w-32">API Status</span>
                  <span className="font-medium text-amber-600">
                    Test Account Access (Basic Access pending)
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Learn More</h2>
          <p className="text-slate-400 text-lg mb-8">
            Explore our product features or get in touch with us.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/product">
              <Button
                size="lg"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8"
              >
                View Product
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
