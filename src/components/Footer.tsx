import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CONTENT_CONFIG } from '../config/content';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  campusAddress?: string;
  supportPhone?: string;
  supportEmail?: string;
}

export const Footer: React.FC<FooterProps> = ({
  campusAddress = CONTENT_CONFIG.campusAddress,
  supportPhone = CONTENT_CONFIG.supportPhone,
  supportEmail = CONTENT_CONFIG.supportEmail,
}) => {
  return (
    <footer className="relative z-10 bg-[#172347] text-slate-200 border-t-4 border-[#FCD264] rounded-t-[2rem] sm:rounded-t-[2.75rem] pt-12 sm:pt-14 pb-8 pb-[max(2rem,env(safe-area-inset-bottom))] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-10 border-b border-white/10">
          <div className="space-y-4">
            <BrandLogo variant="dark" to="/" />
            <p className="text-sm text-slate-300 leading-relaxed">
              Structured engineering foundations, live mentor classrooms, interactive
              assignments, and parent progress tracking built for serious learners.
            </p>
            <p className="text-xs text-[#FCD264]/90 font-semibold">
              Rooted in clarity · Live online cohorts &amp; 1-on-1 tracks
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FCD264] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/notes" className="hover:text-white transition-colors">
                  Study Notes &amp; Materials
                </Link>
              </li>
              <li>
                <Link to="/courses/students" className="hover:text-white transition-colors">
                  {CONTENT_CONFIG.audienceStudentsLabel}
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/professionals"
                  className="hover:text-white transition-colors"
                >
                  {CONTENT_CONFIG.audienceProfessionalsLabel}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Portal Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#4ADE80] mb-4">Our Courses</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/courses/students"
                  className="font-bold text-[#FCD264] hover:underline"
                >
                  Full-Stack Engineering Mastery
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/professionals"
                  className="font-bold text-[#F98B69] hover:underline"
                >
                  Applied AI &amp; ML Systems
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/students"
                  className="font-bold text-[#FBBF24] hover:underline"
                >
                  Core STEM &amp; Algorithms
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/students"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Embedded Systems &amp; IoT Labs
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/professionals"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Career Readiness &amp; System Design
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#F98B69] mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F98B69] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${supportEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FCD264] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="text-xs leading-relaxed text-slate-300">{campusAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {CONTENT_CONFIG.brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
