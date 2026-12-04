import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogIn, LogOut, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import { CONTENT_CONFIG } from '../config/content';
import { BrandLogo } from './BrandLogo';
import { useToast } from './ui/Toast';

interface NavbarProps {
  onOpenSearch: () => void;
  supportPhone?: string;
  supportEmail?: string;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/notes', label: 'Study Notes & Materials', end: false },
  { to: '/courses/students', label: CONTENT_CONFIG.audienceStudentsLabel, end: false },
  {
    to: '/courses/professionals',
    label: CONTENT_CONFIG.audienceProfessionalsLabel,
    end: false,
  },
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

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#F26B3A] focus:text-white focus:font-bold focus:text-xs"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0F1B3D]/95 backdrop-blur-md border-b border-[#E8EDF3] dark:border-slate-800 shadow-[0_2px_12px_rgba(23,35,71,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="shrink-0">
            <BrandLogo to="/" />
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-6"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#F26B3A]'
                      : 'text-[#172347] dark:text-slate-200 hover:text-[#F26B3A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-0.5 mx-auto w-7 h-0.5 rounded-full bg-[#F26B3A]"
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
              className="w-10 h-10 rounded-xl text-[#172347] dark:text-slate-200 hover:bg-[#EEF2F7] dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl text-[#172347] dark:text-slate-200 hover:bg-[#EEF2F7] dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  className="hidden sm:inline-flex items-center gap-2 h-11 bg-[#172347] hover:bg-[#0F1B3D] text-white px-4 rounded-xl text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#FCD264]" />
                  <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden sm:inline-flex w-11 h-11 rounded-xl border border-[#E8EDF3] dark:border-slate-700 text-[#172347] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-2 h-11 bg-[#172347] hover:bg-[#0F1B3D] text-white px-5 rounded-xl text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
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
              className="lg:hidden w-11 h-11 rounded-xl border border-[#E8EDF3] dark:border-slate-700 flex items-center justify-center text-[#172347] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-[72px] bg-[#0F1B3D]/40 backdrop-blur-xs z-30"
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
            />
            <div className="lg:hidden relative z-40 border-t border-[#E8EDF3] dark:border-slate-800 bg-white dark:bg-[#0F1B3D] px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2 shadow-xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
              <div className="space-y-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `w-full px-4 py-3 min-h-11 rounded-xl text-sm font-semibold flex items-center transition-colors ${
                        isActive
                          ? 'bg-[#F98B69]/15 text-[#F26B3A] font-bold'
                          : 'bg-[#F8FAFC] dark:bg-slate-800/70 text-[#172347] dark:text-slate-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E8EDF3] dark:border-slate-800 flex items-center gap-2">
                {user ? (
                  <>
                    <Link
                      to={roleHomePath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 bg-[#172347] text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#FCD264]" />
                      <span>Open Portal</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        void handleLogout();
                      }}
                      className="min-h-11 px-4 py-2.5 rounded-xl border border-[#E8EDF3] dark:border-slate-700 text-sm font-semibold"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 bg-[#172347] text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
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
