import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import { BrandLogo } from './BrandLogo';
import { useToast } from './ui/Toast';

interface NavbarProps {
  onOpenSearch: () => void;
  supportPhone?: string;
  supportEmail?: string;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses for Kids', end: false },
  { to: '/teacher-training', label: 'Teacher Training', end: false },
  { to: '/notes', label: 'Study Notes', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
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

  const whatsappHref = buildAcademyWhatsAppLink();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#F26A21] focus:text-white focus:font-bold focus:text-xs"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 w-full bg-[#FFFDF7]/95 dark:bg-[#04120c]/95 backdrop-blur-md border-b border-amber-200/80 dark:border-emerald-900 shadow-[0_2px_14px_rgba(23,35,71,0.06)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          <div className="shrink-0">
            <BrandLogo to="/" />
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center justify-center gap-5"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#F26A21] dark:text-amber-300'
                      : 'text-[#172347] dark:text-emerald-100 hover:text-[#F26A21] dark:hover:text-amber-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-0.5 mx-auto w-7 h-0.5 rounded-full bg-[#F8B91E]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search courses and study materials"
              className="w-10 h-10 rounded-xl text-[#172347] dark:text-emerald-200 hover:bg-amber-50 dark:hover:bg-emerald-950 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl text-[#172347] dark:text-emerald-200 hover:bg-amber-50 dark:hover:bg-emerald-950 flex items-center justify-center transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 h-11 bg-[#2E7D32] hover:bg-[#236327] text-white px-4 rounded-xl text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{ACADEMY_CONFIG.publicCopy.whatsappCtaLabel}</span>
            </a>

            {user ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  className="hidden sm:inline-flex items-center gap-2 h-11 bg-[#172347] hover:bg-[#223466] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-4 rounded-xl text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#F8B91E]" />
                  <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden sm:inline-flex w-11 h-11 rounded-xl border border-slate-200 dark:border-emerald-800 text-[#172347] dark:text-emerald-100 hover:bg-amber-50 dark:hover:bg-emerald-950 items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-2 h-11 bg-[#172347] hover:bg-[#223466] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-5 rounded-xl text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="xl:hidden w-11 h-11 rounded-xl border border-slate-200 dark:border-emerald-800 flex items-center justify-center text-[#172347] dark:text-emerald-100 hover:bg-amber-50 dark:hover:bg-emerald-950"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <div
              className="xl:hidden fixed inset-0 top-[64px] sm:top-[72px] bg-[#172347]/50 backdrop-blur-xs z-30"
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
            />
            <div className="xl:hidden relative z-40 border-t border-amber-200 dark:border-emerald-900 bg-[#FFFDF7] dark:bg-[#071e15] px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2 shadow-xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
              <div className="space-y-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `w-full px-4 py-3 min-h-11 rounded-xl text-sm font-bold flex items-center transition-colors ${
                        isActive
                          ? 'bg-[#FFF3EC] dark:bg-orange-950/40 text-[#B84307] dark:text-amber-300'
                          : 'bg-white dark:bg-[#082419] text-[#172347] dark:text-emerald-100 border border-slate-100 dark:border-emerald-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-emerald-900 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 inline-flex items-center justify-center gap-2 bg-[#2E7D32] text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us ({ACADEMY_CONFIG.contact.phoneDisplay})</span>
                </a>
                {user ? (
                  <>
                    <Link
                      to={roleHomePath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 bg-[#172347] dark:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#F8B91E]" />
                      <span>Open Portal</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        void handleLogout();
                      }}
                      className="min-h-11 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-800 text-sm font-bold"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 bg-[#172347] dark:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </header>
    </>
  );
};
