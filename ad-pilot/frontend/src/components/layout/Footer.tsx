import { Radio, Mail, Globe, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0F172A] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
                <Radio className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">AdsFlow</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Google Ads API management dashboard for advertisers and account managers.
            </p>
            <div className="space-y-2 text-sm">
              <a
                href="https://neaksina.site"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Globe className="h-4 w-4" />
                neaksina.site
              </a>
              <a
                href="mailto:adsflow@neaksina.site"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4" />
                adsflow@neaksina.site
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/product" className="hover:text-white transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/demo" className="hover:text-white transition-colors">
                  Demo
                </Link>
              </li>
              <li>
                <Link to="/demo" className="hover:text-white transition-colors">
                  API Compliance
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-2">
                <Shield className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-400">Google API Compliant</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm">
            © {currentYear} AdsFlow. All rights reserved.
          </p>
          <p className="text-xs text-slate-500">
            Google Ads API SaaS — Not affiliated with Google LLC
          </p>
        </div>
      </div>
    </footer>
  );
}
