import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarClock,
  Clock,
  Eye,
  FileText,
  Lock,
  Megaphone,
  Sparkles,
  Video,
} from 'lucide-react';
import type { DocumentDTO, SessionDTO, StudentDashboardDTO } from '@shared/types/domain';
import { api } from '../../lib/api';
import { CONTENT_CONFIG, getViewerTimezone } from '../../config/content';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { VirtualAbacus } from '../../components/VirtualAbacus';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBadge } from '../../components/ui/ProgressBadge';
import { Skeleton } from '../../components/ui/Skeleton';

export function isSessionJoinable(session: SessionDTO): boolean {
  if (session.status === 'live') return true;
  if (session.status === 'cancelled' || session.status === 'completed') return false;
  const startMs = new Date(session.sessionDate).getTime();
  if (Number.isNaN(startMs)) return false;
  const endMs = startMs + session.durationMinutes * 60_000;
  const nowMs = Date.now();
  return nowMs >= startMs - 30 * 60_000 && nowMs <= endMs + 15 * 60_000;
}

interface StudentOverviewSectionProps {
  firstName: string;
  onViewDocument: (doc: DocumentDTO) => void;
}

export const StudentOverviewSection: React.FC<StudentOverviewSectionProps> = ({
  firstName,
  onViewDocument,
}) => {
  const { data: res, isLoading } = useQuery({
    queryKey: ['student', 'overview'],
    queryFn: () => api.get<{ data: StudentDashboardDTO }>('/student/overview'),
  });

  const overview = res?.data;
  const tz = getViewerTimezone();

  if (isLoading || !overview) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Skeleton className="h-64 w-full rounded-3xl lg:col-span-3" />
          <Skeleton className="h-64 w-full rounded-3xl lg:col-span-2" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-56 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  const { profile, nextSession, classes, documents, notices } = overview;

  return (
    <div className="space-y-6">
      {/* Green Banner Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[var(--green-800)] via-[var(--green-700)] to-[var(--green-900)] text-[var(--text-on-dark)] p-6 sm:p-8 shadow-[var(--shadow-elevated)] relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>LEARNING PORTAL · {profile.levelLabel || '1-ON-1 ONLINE CLASS'}</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to explore, {firstName}? 🌟
          </h2>
          <p className="text-sm sm:text-base font-semibold text-[var(--text-on-dark-muted)] flex items-center gap-2">
            <CalendarClock className="w-4 h-4 shrink-0" />
            {nextSession ? (
              <span>
                Next Session: {nextSession.title} — {formatDateTime(nextSession.sessionDate)}
              </span>
            ) : (
              <span>You&apos;re all caught up on your scheduled classes!</span>
            )}
          </p>
        </div>
      </div>

      {/* 2-Column Row (~60% Documents + ~40% Virtual Abacus) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Documents Sent by Your Teacher */}
        <Card className="p-6 flex flex-col gap-4 h-full min-w-0 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--accent-primary)]" />
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Documents Sent by Your Teacher
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-default)] text-[11px] font-bold">
                <Lock className="w-3 h-3" />
                <span>Web View Only · Downloads Disabled</span>
              </span>
            </div>
            <Link
              to="/student/documents"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>All Documents ({documents.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {documents.length === 0 ? (
            <EmptyState
              title="No worksheets assigned yet"
              description="Protected study sheets and module PDFs sent by your mentor appear here."
              icon={<FileText className="w-5 h-5" />}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {documents.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone="green">{doc.docType}</Badge>
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {doc.title}
                      </p>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                      {doc.description || doc.courseTitle || 'Assigned worksheet'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewDocument(doc)}
                    className="shrink-0 px-3.5 py-2 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View in Web</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Virtual Abacus Card */}
        <Card className="p-6 flex flex-col justify-between gap-4 h-full min-w-0 lg:col-span-2">
          <div className="flex items-start gap-2.5">
            <Calculator className="w-5 h-5 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Virtual Abacus
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Tap the beads to practise counting
              </p>
            </div>
          </div>
          <VirtualAbacus />
        </Card>
      </div>

      {/* 2-Column Row: My Classes + Learning Progress & Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Classes */}
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-[var(--accent-secondary)]" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                My Classes
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-primary)]">
              <Clock className="w-3 h-3 text-[var(--accent-secondary)]" />
              <span>{tz}</span>
            </span>
          </div>

          {classes.length === 0 ? (
            <EmptyState
              title="No upcoming sessions"
              description="Your scheduled live classrooms and 1-on-1 check-ins appear here."
              icon={<CalendarClock className="w-5 h-5" />}
            />
          ) : (
            <div className="space-y-3">
              {classes.slice(0, 3).map((cls) => {
                const joinable = isSessionJoinable(cls);
                return (
                  <div
                    key={cls.id}
                    className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {cls.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {formatDateTime(cls.sessionDate)} · {cls.durationMinutes}m
                      </p>
                    </div>
                    {cls.meetingUrl ? (
                      joinable ? (
                        <a
                          href={cls.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 min-h-10 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Class</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Opens 30 minutes before start"
                          className="shrink-0 min-h-10 px-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)] text-xs font-bold cursor-not-allowed"
                        >
                          Opens 30m prior
                        </button>
                      )
                    ) : (
                      <Badge tone="slate">Scheduled</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Learning Progress & Materials */}
        <Card className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--accent-secondary)]" />
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Learning Progress &amp; Materials
                </h3>
              </div>
              <Badge tone="emerald">{profile.levelLabel}</Badge>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                  {CONTENT_CONFIG.currentModuleLabel}
                </p>
                <p className="text-base font-bold text-[var(--text-primary)]">
                  {profile.currentModule}
                </p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {profile.focusTopics || 'Consistent steady practice every week.'}
                </p>
              </div>
              <ProgressBadge
                completed={profile.completedModules}
                total={profile.totalModules}
                size={68}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Roll No:{' '}
              <span className="font-mono font-bold text-[var(--text-primary)]">
                {profile.rollNo}
              </span>
            </span>
            <Link
              to="/student/documents"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>View All Materials</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Notices Strip */}
      {notices.length > 0 && (
        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[var(--accent-secondary)]" />
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Academy Notices
              </h3>
            </div>
            <Link
              to="/student/notices"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notices.slice(0, 2).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1"
              >
                <p className="text-xs font-bold text-[var(--text-primary)]">{n.title}</p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{n.body}</p>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {formatDateShort(n.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
