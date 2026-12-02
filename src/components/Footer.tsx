import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  campusAddress?: string;
  supportPhone?: string;
  supportEmail?: string;
}

export const Footer: React.FC<FooterProps> = ({
  campusAddress = '#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103',
  supportPhone = '+91 98765 43210',
  supportEmail = 'support@d2learning.in',
}) => {
  return (
    <footer className="relative z-10 bg-[#042718] text-emerald-100/90 pt-12 sm:pt-14 pb-8 pb-[max(2rem,env(safe-area-inset-bottom))] border-t border-emerald-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-10 border-b border-emerald-900/50">
          <div className="sm:col-span-2 space-y-4">
            <BrandLogo variant="dark" to="/" />
            <p className="text-sm text-emerald-100/80 leading-relaxed max-w-sm">
              Empowering students, engineering graduates, and professionals with structured
              conceptual roots, hands-on labs, and production-level skills.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3 sm:mb-4">
              Core Programs
            </h3>
            <ul className="space-y-1 md:space-y-2.5 text-sm md:text-xs">
              <li>
                <Link
                  to="/courses?category=Programming+%26+Dev"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Programming &amp; Development
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Data+Science+%26+AI"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Data Science &amp; Artificial Intelligence
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Electronics+%26+IoT"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Electronics &amp; Embedded IoT
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Academic+Foundation"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Academic Foundation STEM
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Skill+%26+Career+Dev"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Executive Career Placement
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3 sm:mb-4">
              Academy Links
            </h3>
            <ul className="space-y-1 md:space-y-2.5 text-sm md:text-xs">
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  About D2 Learning
                </Link>
              </li>
              <li>
                <Link
                  to="/programs"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Structured Learning Paths
                </Link>
              </li>
              <li>
                <Link
                  to="/resources"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Study Guides &amp; Code Vault
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Contact &amp; Campus Locator
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors"
                >
                  Role Portals (Student / Faculty / Admin)
                </Link>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3 sm:mb-4">
              Connect With Us
            </h3>
            <ul className="space-y-2 text-sm md:text-xs">
              <li className="flex items-start gap-2.5 py-1">
                <MapPin
                  className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{campusAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors tabular-nums"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white transition-colors break-all"
                >
                  {supportEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm md:text-xs text-emerald-200/80">
          <p>© 2026 D2 Learning Root Academy. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/about"
              className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white"
            >
              Academic Standards
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center min-h-11 md:min-h-0 hover:text-white"
            >
              Support Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
