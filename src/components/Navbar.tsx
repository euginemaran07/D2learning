import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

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
      <div className="relative z-40 w-full bg-[#063a23] text-emerald-100 text-xs py-1.5 sm:py-2 px-4 sm:px-6 xl:px-8 border-b border-emerald-900/50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 sm:gap-2">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-medium tracking-wide">
            <span className="inline-flex items-center gap-1.5 text-white">
              <GraduationCap
                className="w-3.5 h-3.5 text-amber-400 shrink-0"
                aria-hidden="true"
              />
              <span>Empowering Learners</span>
            </span>
            <span className="text-emerald-700 hidden min-[375px]:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden min-[375px]:inline-flex items-center gap-1.5 text-emerald-100/90">
              <Laptop className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Practical Learning</span>
            </span>
            <span className="text-emerald-700 hidden lg:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-emerald-100/90">
              <Rocket className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Future Ready Skills</span>
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs shrink-0">
            <a
              href={`tel:${supportPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-0 py-1 sm:py-0 text-emerald-100/90 hover:text-white transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{supportPhone}</span>
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{supportEmail}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="bg-white/95 dark:bg-[#051a11]/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 dark:border-emerald-900/70 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 xl:px-8 h-[68px] flex items-center justify-between gap-2 xl:gap-4">
          <BrandLogo onClick={() => setMobileOpen(false)} />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-sm font-semibold"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-2.5 xl:px-4 py-2 rounded-full whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                    isActive
                      ? 'bg-[#c2410c] text-white font-bold shadow-sm'
                      : 'text-slate-700 dark:text-emerald-100 hover:text-[#0a3826] dark:hover:text-white hover:bg-emerald-50/70 dark:hover:bg-emerald-900/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search courses, programs, and resources"
              className="w-11 h-11 lg:w-9 lg:h-9 rounded-full text-slate-600 dark:text-emerald-200 hover:text-[#0a3826] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-emerald-900/50 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-11 h-11 lg:w-9 lg:h-9 rounded-full text-slate-600 dark:text-emerald-200 hover:text-[#0a3826] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-emerald-900/50 flex items-center justify-center transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  className="hidden sm:inline-flex items-center gap-2 min-h-11 lg:min-h-10 bg-[#063a23] hover:bg-[#095131] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-3 xl:px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden sm:inline-flex w-11 h-11 lg:w-9 lg:h-9 rounded-lg border border-slate-200 dark:border-emerald-800 text-slate-600 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-emerald-900/40 items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-11 lg:min-h-10 border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-emerald-100 hover:border-[#0a3826] dark:hover:border-emerald-500 px-3 xl:px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <User className="w-4 h-4 text-slate-500 dark:text-emerald-300" />
                  <span>Login</span>
                </Link>

                <Link
                  to="/courses"
                  className="hidden sm:inline-flex items-center gap-1.5 min-h-11 lg:min-h-10 bg-gradient-to-r from-[#d9531e] to-[#c2410c] hover:from-[#c2410c] hover:to-[#9a3412] text-white px-3 xl:px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all whitespace-nowrap"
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
              className="lg:hidden w-11 h-11 rounded-lg border border-slate-200 dark:border-emerald-800 flex items-center justify-center text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-emerald-900/40"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-[68px] bg-slate-950/45 backdrop-blur-xs z-30"
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
            />
            <div className="lg:hidden relative z-40 border-t border-slate-100 dark:border-emerald-900 bg-white dark:bg-[#051a11] px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 shadow-xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-4 py-2.5 min-h-11 rounded-xl text-sm font-semibold flex items-center text-left transition-colors ${
                        isActive
                          ? 'bg-[#c2410c] text-white font-bold'
                          : 'bg-slate-50 dark:bg-emerald-950/70 text-slate-700 dark:text-emerald-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-emerald-900 flex flex-col min-[360px]:flex-row items-stretch min-[360px]:items-center gap-2">
                {user ? (
                  <>
                    <Link
                      to={roleHomePath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 bg-[#063a23] text-white px-4 py-2.5 rounded-xl text-sm font-bold"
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
                      className="min-h-11 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-emerald-800 text-sm font-semibold"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-emerald-100 px-4 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      <User className="w-4 h-4" />
                      <span>Login</span>
                    </Link>
                    <Link
                      to="/courses"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 min-h-11 inline-flex items-center justify-center gap-1.5 bg-[#c2410c] text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <span>Enroll Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </header>
    </>
  );
};
