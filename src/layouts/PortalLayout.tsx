import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, LogOut, Menu, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Drawer } from '../components/ui/Drawer';
import { useToast } from '../components/ui/Toast';
import { BrandLogo } from '../components/BrandLogo';

export interface PortalNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface PortalLayoutProps {
  portalTitle: string;
  portalRoleLabel: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  breadcrumb: string;
  unreadNotifications?: number;
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  portalTitle,
  portalRoleLabel,
  navItems,
  activeTab,
  onSelectTab,
  breadcrumb,
  unreadNotifications = 0,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout('/login');
    showToast('Signed out.');
    navigate('/login', { replace: true });
  };

  const renderSidebarContent = (onItemChosen?: () => void) => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-100 dark:border-emerald-900/70">
        <BrandLogo to="/" />
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
            {portalTitle}
          </span>
          <Badge tone="emerald">{portalRoleLabel}</Badge>
        </div>
      </div>

      <nav
        className="flex-1 p-3 space-y-1 overflow-y-auto"
        aria-label={`${portalTitle} navigation`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onItemChosen?.();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#063a23] text-white dark:bg-emerald-600 shadow-xs'
                  : 'text-slate-700 dark:text-emerald-100 hover:bg-emerald-50 dark:hover:bg-emerald-900/40'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 dark:border-emerald-900/70 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-emerald-200 hover:bg-slate-100 dark:hover:bg-emerald-900/40"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6faf7] dark:bg-[#04140d] text-slate-900 dark:text-emerald-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 bg-white dark:bg-[#051a11] border-r border-slate-200 dark:border-emerald-900/70 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title={portalTitle}
      >
        {renderSidebarContent(() => setMobileMenuOpen(false))}
      </Drawer>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#051a11]/95 backdrop-blur-md border-b border-slate-200 dark:border-emerald-900/70 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-emerald-800 flex items-center justify-center"
            >
              <Menu className="w-4 h-4" />
            </button>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-semibold truncate"
            >
              <NavLink to="/" className="text-slate-500 dark:text-emerald-300 hover:underline">
                Academy
              </NavLink>
              <span className="text-slate-400">/</span>
              <span className="text-[#063a23] dark:text-emerald-100 font-extrabold truncate">
                {breadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-emerald-900/50 flex items-center justify-center text-slate-600 dark:text-emerald-200"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <Bell
                className="w-4 h-4 text-slate-600 dark:text-emerald-200"
                aria-hidden="true"
              />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#ea580c] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </div>

            {user && (
              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-emerald-800">
                <Avatar initials={user.avatarInitials} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-emerald-300/80 mt-0.5">
                    {user.email}
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
