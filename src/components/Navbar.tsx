import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  Laptop,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Phone,
  Rocket,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import { useToast } from './ui/Toast';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onOpenSearch: () => void;
  supportPhone?: string;
  supportEmail?: string;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses', end: false },
  { to: '/programs', label: 'Programs', end: false },
  { to: '/resources', label: 'Resources', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  supportPhone = '+91 98765 43210',
  supportEmail = 'support@d2learning.in',
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('Signed out cleanly.');
    navigate('/');
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#f07412] focus:text-white focus:font-bold focus:text-xs"
      >
        Skip to main content
      </a>

      {/* Top Utility Strip */}
      <div className="relative z-40 w-full bg-[#063a23] text-emerald-100 text-xs py-2 px-4 sm:px-8 border-b border-emerald-900/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide">
            <span className="inline-flex items-center gap-1.5 text-white whitespace-nowrap">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Empowering Learners
            </span>
            <span className="text-emerald-700" aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-100/90 whitespace-nowrap">
              <Laptop className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Practical Learning
            </span>
            <span className="text-emerald-700 hidden sm:inline" aria-hidden="true">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90 whitespace-nowrap">
              <Rocket className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Future Ready Skills
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a
              href={`tel:${supportPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 text-emerald-100/90 hover:text-white transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              {supportPhone}
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              {supportEmail}
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="bg-white/95 dark:bg-[#051a11]/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 dark:border-emerald-900/70 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[68px] flex items-center justify-between gap-4">
          <BrandLogo onClick={() => setMobileOpen(false)} />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 text-sm font-semibold"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                    isActive
                      ? 'bg-[#ea580c] text-white font-bold shadow-sm'
                      : 'text-slate-700 dark:text-emerald-100 hover:text-[#0a3826] dark:hover:text-white hover:bg-emerald-50/70 dark:hover:bg-emerald-900/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search courses, programs, and resources"
              className="w-9 h-9 rounded-full text-slate-600 dark:text-emerald-200 hover:text-[#0a3826] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-emerald-900/50 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-full text-slate-600 dark:text-emerald-200 hover:text-[#0a3826] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-emerald-900/50 flex items-center justify-center transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  className="hidden sm:inline-flex items-center gap-2 bg-[#063a23] hover:bg-[#095131] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden sm:inline-flex w-9 h-9 rounded-lg border border-slate-200 dark:border-emerald-800 text-slate-600 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-emerald-900/40 items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-2 border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-emerald-100 hover:border-[#0a3826] dark:hover:border-emerald-500 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <User className="w-4 h-4 text-slate-500 dark:text-emerald-300" />
                  <span>Login</span>
                </Link>

                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#f07412] to-[#ea580c] hover:from-[#ea580c] hover:to-[#d86208] text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all whitespace-nowrap"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-emerald-800 flex items-center justify-center text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-emerald-900/40"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 dark:border-emerald-900 bg-white dark:bg-[#051a11] px-4 py-4 space-y-3 shadow-lg">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors ${
                      isActive
                        ? 'bg-[#ea580c] text-white font-bold'
                        : 'bg-slate-50 dark:bg-emerald-950/70 text-slate-700 dark:text-emerald-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-emerald-900 flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    to={roleHomePath(user.role)}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#063a23] text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Open {user.role} Portal</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void handleLogout();
                    }}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-800 text-sm font-semibold"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-emerald-100 px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <User className="w-4 h-4" />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#ea580c] text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                  >
                    <span>Sign Up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
