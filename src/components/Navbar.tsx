import React, { useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Laptop,
  Mail,
  Menu,
  Phone,
  Rocket,
  Search,
  User,
  X,
} from 'lucide-react';
import { LearnerUser, PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenSearch: () => void;
  onOpenLogin: () => void;
  onOpenEnroll: () => void;
  user: LearnerUser | null;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'courses', label: 'Courses' },
  { id: 'programs', label: 'Programs' },
  { id: 'resources', label: 'Resources' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenSearch,
  onOpenLogin,
  onOpenEnroll,
  user,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Utility Strip */}
      <div className="relative z-40 w-full bg-[#063a23] text-emerald-100 text-xs py-2 px-3 sm:px-8 border-b border-emerald-900/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="hidden md:flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide">
            <span className="inline-flex items-center gap-1.5 text-white whitespace-nowrap">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              Empowering Learners
            </span>
            <span className="text-emerald-700" aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-100/90 whitespace-nowrap">
              <Laptop className="w-3.5 h-3.5 text-amber-400" />
              Practical Learning
            </span>
            <span className="text-emerald-700 hidden sm:inline" aria-hidden="true">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90 whitespace-nowrap">
              <Rocket className="w-3.5 h-3.5 text-amber-400" />
              Future Ready Skills
            </span>
          </div>

          <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-4 sm:gap-5 text-xs">
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1.5 text-emerald-100/90 hover:text-white transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              +91 98765 43210
            </a>
            <a
              href="mailto:support@d2learning.in"
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              support@d2learning.in
            </a>
            <div className="flex items-center gap-2.5 border-l border-emerald-800 pl-3">
              <a
                aria-label="YouTube"
                href="#youtube"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('resources');
                }}
                className="text-white/90 hover:text-amber-400 transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                aria-label="Instagram"
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                }}
                className="text-white/90 hover:text-amber-400 transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                aria-label="LinkedIn"
                href="#linkedin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="text-white/90 hover:text-amber-400 transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          <BrandLogo onClick={() => handleNavClick('home')} />

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1.5 text-sm font-semibold"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                    isActive
                      ? 'bg-[#f07412] text-white font-bold shadow-sm shadow-orange-500/20'
                      : 'text-slate-700 hover:text-[#0a3826] hover:bg-emerald-50/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search courses and resources"
              title="Search Academy"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-slate-600 hover:text-[#0a3826] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-flex items-center gap-2 border border-slate-300 text-slate-700 hover:border-[#0a3826] hover:text-[#0a3826] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4 text-slate-500" />
              <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenEnroll}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#f59e0b] to-[#f07412] hover:from-[#ea580c] hover:to-[#d86208] text-white px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold shadow-sm shadow-orange-500/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enroll<span className="hidden min-[400px]:inline"> Now</span></span>
              <ArrowRight className="w-4 h-4 hidden sm:block" />
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f07412] text-white font-bold'
                        : 'bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-[#0a3826]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold"
              >
                <User className="w-4 h-4" />
                {user ? `Account (${user.name.split(' ')[0]})` : 'Student Login'}
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
