import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  campusAddress?: string;
  supportPhone?: string;
  supportEmail?: string;
}

export const Footer: React.FC<FooterProps> = ({
  campusAddress = ACADEMY_CONFIG.contact.addressPlaceholder,
  supportPhone = ACADEMY_CONFIG.contact.phoneDisplay,
}) => {
  const whatsappUrl = buildAcademyWhatsAppLink();

  return (
    <footer className="relative z-10 bg-[var(--surface-dark)] text-[var(--text-on-dark-muted)] border-t-4 border-[var(--green-500)] rounded-t-[2rem] sm:rounded-t-[2.75rem] pt-12 sm:pt-14 pb-8 pb-[max(2rem,env(safe-area-inset-bottom))] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-10 border-b border-[var(--border-on-dark)]">
          <div className="space-y-4">
            <BrandLogo variant="dark" to="/" />
            <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
              {ACADEMY_CONFIG.posterMottos[0]}. Online &amp; offline classes in English and
              Tamil for ages 6–15, plus adult Teacher Training.
            </p>
            <p className="text-xs text-[var(--green-300)] font-bold tracking-wide">
              {ACADEMY_CONFIG.tagline}
            </p>
            <p className="text-[11px] text-[var(--green-200)]/80">
              Also known on Instagram as {ACADEMY_CONFIG.names.instagramDisplay} ·{' '}
              {ACADEMY_CONFIG.names.legacyPoster}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-on-dark-muted)]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">
                  Courses for Kids
                </Link>
              </li>
              <li>
                <Link to="/teacher-training" className="hover:text-white transition-colors">
                  Teacher Training (Adults)
                </Link>
              </li>
              <li>
                <Link to="/notes" className="hover:text-white transition-colors">
                  Study Notes &amp; Materials
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Free Demo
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
            <h3 className="text-sm font-bold text-white mb-4">Our Courses</h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-on-dark-muted)]">
              <li>
                <Link
                  to="/courses/abacus-kids"
                  className="font-bold text-[var(--green-200)] hover:text-white hover:underline"
                >
                  Abacus &amp; Vedic Maths
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/finger-math-kids"
                  className="font-bold text-[var(--green-200)] hover:text-white hover:underline"
                >
                  Finger Math Workshop
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/rubiks-cube-kids"
                  className="font-bold text-[var(--green-200)] hover:text-white hover:underline"
                >
                  Rubik&apos;s Cube &amp; Pyraminx
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/jolly-phonics-kids"
                  className="hover:text-white transition-colors"
                >
                  Jolly Phonics &amp; Grammar
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/tamil-phonics-kids"
                  className="hover:text-white transition-colors"
                >
                  Tamil, Hindi &amp; Pracharexam
                </Link>
              </li>
              <li>
                <Link
                  to="/courses/us-curriculum-math"
                  className="hover:text-white transition-colors"
                >
                  US Curriculum Math (Online)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4">Contact &amp; Social</h3>
            <ul className="space-y-3 text-sm text-[var(--text-on-dark-muted)]">
              <li className="flex items-center gap-2.5">
                <MessageCircle
                  className="w-4 h-4 text-[var(--green-300)] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white font-bold transition-colors"
                >
                  WhatsApp: {ACADEMY_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="w-4 h-4 text-[var(--green-300)] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={ACADEMY_CONFIG.contact.phoneHref}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  Call: {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram
                  className="w-4 h-4 text-[var(--green-300)] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={ACADEMY_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white inline-flex items-center gap-1 transition-colors"
                >
                  <span>{ACADEMY_CONFIG.contact.instagramHandle}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-[var(--green-300)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="text-xs leading-relaxed text-[var(--green-200)]/85">
                  {campusAddress}
                </span>
              </li>
              <li className="text-xs text-[var(--green-200)]/75">
                Facebook:{' '}
                {ACADEMY_CONFIG.contact.facebookUrl ? (
                  <a
                    href={ACADEMY_CONFIG.contact.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-white"
                  >
                    D2 Learning Facebook
                  </a>
                ) : (
                  <span>Page link to be added by owner</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--green-200)]/75">
          <p>
            © {new Date().getFullYear()} {ACADEMY_CONFIG.names.primary}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white transition-colors">
              About &amp; Policies
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Book Free Demo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
