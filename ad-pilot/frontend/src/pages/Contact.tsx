import { Mail, Globe, MessageSquare, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Separator } from '@/components/ui/separator';

export function Contact() {
  return (
    <PublicLayout 
      title="Contact — AdsFlow"
      description="Contact AdsFlow for business inquiries, Google Ads API review questions, or general support."
    >
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
              Contact{' '}
              <span className="text-[#2563EB]">AdsFlow</span>
            </h1>
            <p className="text-xl text-slate-600">
              Get in touch for business inquiries, API review questions, or general support.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 mb-4">
                  <Mail className="h-6 w-6 text-[#2563EB]" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Email Us</h3>
                <a 
                  href="mailto:adsflow@neaksina.site"
                  className="text-[#2563EB] hover:underline text-sm"
                >
                  adsflow@neaksina.site
                </a>
                <p className="text-slate-500 text-sm mt-2">
                  General inquiries and support
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 mb-4">
                  <Globe className="h-6 w-6 text-[#2563EB]" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Website</h3>
                <a 
                  href="https://neaksina.site"
                  className="text-[#2563EB] hover:underline text-sm"
                >
                  neaksina.site
                </a>
                <p className="text-slate-500 text-sm mt-2">
                  Product information and demo
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 mb-4">
                  <MessageSquare className="h-6 w-6 text-[#2563EB]" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Business Inquiries</h3>
                <a 
                  href="mailto:adsflow@neaksina.site?subject=Business%20Inquiry"
                  className="text-[#2563EB] hover:underline text-sm"
                >
                  Send business inquiry
                </a>
                <p className="text-slate-500 text-sm mt-2">
                  Partnerships and enterprise
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Send a Message</h2>
              <Card className="border-slate-200">
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="your@email.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea 
                      id="message" 
                      placeholder="Tell us more about your inquiry..."
                      rows={5}
                    />
                  </div>
                  <Button className="w-full bg-[#2563EB] hover:bg-[#1D4ED8]">
                    Send Message
                  </Button>
                  <p className="text-xs text-slate-500 text-center">
                    For a direct response, email us at adsflow@neaksina.site
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Google Ads API Review Contact */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Google Ads API Review</h2>
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Reviewer Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">Application Under Review</h3>
                    <p className="text-sm text-blue-800">
                      AdsFlow has applied for Google Ads API Basic Access. 
                      This application is currently under review.
                    </p>
                  </div>

                  <>
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Product Description</h4>
                      <p className="text-sm text-slate-600">
                        AdsFlow is a Google Ads API management dashboard for advertisers 
                        and account managers. It supports account creation, account management, 
                        campaign creation, campaign management, and reporting services.
                      </p>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Current Status</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-600">Operating in test mode</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-600">Test account access confirmed</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-600">Privacy Policy published</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-600">Terms of Service published</span>
                        </li>
                      </ul>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Contact for Review</h4>
                      <div className="space-y-2 text-sm">
                        <p className="text-slate-600">
                          <span className="font-medium">Email:</span>{' '}
                        <a 
                          href="mailto:adsflow@neaksina.site" 
                          className="text-[#2563EB] hover:underline"
                        >
                          adsflow@neaksina.site
                        </a>
                      </p>
                      <p className="text-slate-600">
                        <span className="font-medium">Domain:</span>{' '}
                        <a 
                          href="https://neaksina.site" 
                          className="text-[#2563EB] hover:underline"
                        >
                          https://neaksina.site/
                        </a>
                      </p>
                    </div>
                  </div>
                  </>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Business Inquiries */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Business Inquiries</h2>
          <p className="text-lg text-slate-600 mb-8">
            Interested in partnership opportunities, enterprise solutions, or custom integrations? 
            We&apos;d love to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="mailto:adsflow@neaksina.site?subject=Business%20Inquiry"
            >
              <Button
                size="lg"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8"
              >
                <Mail className="mr-2 h-4 w-4" />
                Email Business Team
              </Button>
            </a>
            <Link to="/demo">
              <Button
                variant="outline"
                size="lg"
                className="px-8"
              >
                View Product Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
