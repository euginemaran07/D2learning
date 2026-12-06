import React, { useEffect, useState } from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { NotificationDTO } from '@shared/types/domain';
import { useAuth } from '../app/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { CONTENT_CONFIG } from '../config/content';
import { BrandLogo } from '../components/BrandLogo';
import { Avatar } from '../components/ui/Avatar';
import { useToast } from '../components/ui/Toast';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

export interface SidebarNavGroup {
  heading?: string;
  items: SidebarNavItem[];
}

export type PortalVariant = 'admin' | 'teacher' | 'student' | 'parent';

interface ReferencePortalShellProps {
  variant: PortalVariant;
  groups: SidebarNavGroup[];
  sidebarHeaderExtra?: React.ReactNode;
  topbarLeft: React.ReactNode;
  topbarRightExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const ReferencePortalShell: React.FC<ReferencePortalShellProps> = ({
  variant,
  groups,
  sidebarHeaderExtra,
  topbarLeft,
  topbarRightExtra,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    setMobileOpen(false);
    setBellOpen(false);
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

  const { data: notifRes } = useQuery({
    queryKey: ['notifications', 'header'],
    queryFn: () => api.get<{ data: NotificationDTO[]; unreadCount: number }>('/notifications'),
    enabled: Boolean(user),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const unread = notifRes?.unreadCount ?? 0;
  const recentNotifs = (notifRes?.data ?? []).slice(0, 6);

  const handleLogout = async () => {
    await logout('/login');
    showToast('Signed out.');
    navigate('/login', { replace: true });
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[var(--border-subtle)]">
        <BrandLogo to="/" />

        {variant === 'admin' && (
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
            ADMIN PORTAL
          </p>
        )}
        {variant === 'teacher' && (
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
            EDUCATOR PORTAL
          </p>
        )}
        {variant === 'parent' && (
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
            PARENT PORTAL
          </p>
        )}
        {sidebarHeaderExtra && <div className="mt-3">{sidebarHeaderExtra}</div>}
      </div>

      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        aria-label="Portal Navigation"
      >
        {groups.map((group, gIdx) => (
          <div key={group.heading ?? `grp-${gIdx}`} className="space-y-1">
            {group.heading && (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                {group.heading}
              </p>
            )}
            {group.items.map((item) => {
              const hasQuery = item.to.includes('?');
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => {
                    const currentFull = `${location.pathname}${location.search}`;
                    const active = hasQuery
                      ? currentFull === item.to ||
                        (item.to.endsWith('tab=COURSES') &&
                          location.pathname === '/admin/courses' &&
                          !location.search)
                      : isActive;

                    return `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white shadow-[var(--shadow-card)]'
                        : 'text-[var(--text-body)] hover:bg-[var(--surface-tint)] hover:text-[var(--text-primary)]'
                    }`;
                  }}
                >
                  {({ isActive }) => {
                    const currentFull = `${location.pathname}${location.search}`;
                    const active = hasQuery
                      ? currentFull === item.to ||
                        (item.to.endsWith('tab=COURSES') &&
                          location.pathname === '/admin/courses' &&
                          !location.search)
                      : isActive;
                    return (
                      <>
                        <span
                          className={`shrink-0 ${
                            active ? 'text-white' : 'text-[var(--accent-secondary)]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </>
                    );
                  }}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[var(--border-subtle)] text-[var(--text-muted)]">
        {variant === 'student' || variant === 'parent' ? (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-11 rounded-xl bg-[var(--danger-bg)] hover:bg-[var(--danger-solid)] hover:text-white border border-[var(--danger-border)] text-[var(--danger-text)] font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        ) : (
          <p className="text-[11px] font-semibold text-center">{CONTENT_CONFIG.brandName}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-transparent text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 sticky top-0 h-screen bg-[var(--surface-header)] backdrop-blur-md border-r border-[var(--border-subtle)]">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-[var(--surface-overlay)] backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <aside
            className="w-72 max-w-[85vw] h-[100dvh] shadow-[var(--shadow-elevated)] flex flex-col bg-[var(--surface-card)] text-[var(--text-primary)] border-r border-[var(--border-subtle)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close portal menu"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{renderNavContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 min-h-16 bg-[var(--surface-header)] backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-6 lg:px-8 py-3 flex items-center">
          <div className="w-full flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open portal navigation"
                className="lg:hidden w-10 h-10 rounded-xl border border-[var(--border-default)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-tint)] shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">{topbarLeft}</div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {topbarRightExtra}

              {/* Notification Bell Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellOpen((o) => !o)}
                  aria-label="Toggle notifications"
                  className="relative w-10 h-10 rounded-xl border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-primary)] hover:bg-[var(--surface-tint)]"
                >
                  <Bell className="w-4 h-4" />
                  {unread > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--accent-secondary)]" />
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-elevated)] p-3 space-y-2 z-50">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Notifications ({unread} unread)
                      </span>
                      {unread > 0 && (
                        <button
                          type="button"
                          onClick={() => markAllMutation.mutate()}
                          className="text-[11px] font-bold text-[var(--accent-secondary)] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {recentNotifs.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] px-1 py-4 text-center">
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {recentNotifs.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              if (!n.isRead) markReadMutation.mutate(n.id);
                              setBellOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left p-2.5 rounded-xl text-xs transition-colors ${
                              n.isRead
                                ? 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                                : 'bg-[var(--surface-tint)] text-[var(--text-primary)] font-semibold'
                            }`}
                          >
                            <p className="font-bold">{n.title}</p>
                            <p className="text-[11px] opacity-80 line-clamp-2 mt-0.5">
                              {n.body}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {(variant === 'admin' || variant === 'teacher') && user && (
                <div className="flex items-center gap-2.5 pl-1">
                  <div className="hidden sm:block text-right">
                    <p className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                      {user.name}
                    </p>
                    {variant === 'admin' ? (
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                        SUPER_ADMIN
                      </p>
                    ) : (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-[var(--accent-primary)] text-[10px] font-bold">
                        Lead Trainer
                      </span>
                    )}
                  </div>
                  <Avatar initials={user.avatarInitials} size="sm" tone="navy" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Logout"
                    className="min-h-10 px-3 py-1.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] text-xs font-bold text-[var(--danger-text)] hover:bg-[var(--danger-solid)] hover:text-white inline-flex items-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};
