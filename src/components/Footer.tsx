import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CourseCategory, PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: PageRoute, categoryFilter?: CourseCategory) => void;
  onShowToast: (message: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onShowToast }) => {
  return (
    <footer className="relative z-10 bg-[#042718] text-slate-300 pt-14 pb-8 border-t border-emerald-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-emerald-900/50">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo variant="dark" onClick={() => onNavigate('home')} />
            <p className="text-xs sm:text-sm text-emerald-100/75 leading-relaxed max-w-sm">
              Empowering students, engineering graduates, and professionals with structured conceptual roots, hands-on labs, and production-level skills.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                aria-label="YouTube Channel"
                className="w-8 h-8 rounded-lg bg-emerald-900/70 hover:bg-[#f07412] text-emerald-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                aria-label="Instagram"
                className="w-8 h-8 rounded-lg bg-emerald-900/70 hover:bg-[#f07412] text-emerald-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-lg bg-emerald-900/70 hover:bg-[#f07412] text-emerald-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Core Programs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-4">
              Core Programs
            </h4>
            <ul className="space-y-2.5 text-xs text-emerald-100/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', 'Programming & Dev')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Programming &amp; Development
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', 'Data Science & AI')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Data Science &amp; Artificial Intelligence
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', 'Electronics & IoT')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Electronics &amp; Embedded IoT
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', 'Academic Foundation')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Academic Foundation STEM
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courses', 'Skill & Career Dev')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Executive Career Placement
                </button>
              </li>
            </ul>
          </div>

          {/* Academy Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-4">
              Academy Links
            </h4>
            <ul className="space-y-2.5 text-xs text-emerald-100/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  About D2 Learning
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('programs')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Structured Learning Paths
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('resources')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Study Guides &amp; Code Vault
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Faculty &amp; Expert Mentors
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Contact &amp; Campus Locator
                </button>
              </li>
            </ul>
          </div>

          {/* Connect With Us */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-4">
              Connect With Us
            </h4>
            <ul className="space-y-3 text-xs text-emerald-100/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <span>#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-orange-400 shrink-0" />
                <a href="tel:+919876543210" className="hover:text-white transition-colors tabular-nums">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                <a href="mailto:support@d2learning.in" className="hover:text-white transition-colors">
                  support@d2learning.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/60">
          <p>© 2026 D2 Learning Root Academy. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            {['Privacy Policy', 'Terms of Service', 'Honor Code', 'Refund Policy'].map((policy) => (
              <button
                key={policy}
                type="button"
                onClick={() =>
                  onShowToast(`${policy}: D2 Learning respects learner privacy and transparent academic standards.`)
                }
                className="hover:text-white transition-colors cursor-pointer"
              >
                {policy}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
