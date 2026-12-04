import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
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
        <Skeleton className="h-48 w-full rounded-3xl" />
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
      {/* Navy Gradient Banner Card (Screenshot 9) */}
      <div className="rounded-3xl bg-gradient-to-br from-[#172347] via-[#1B2C5C] to-[#0F1B3D] text-white p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FCD264] text-[11px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>LEARNING PORTAL · {profile.levelLabel || '1-ON-1 ONLINE CLASS'}</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to explore, {firstName}? 🌟
          </h2>
          <p className="text-sm sm:text-base font-semibold text-[#FCD264] flex items-center gap-2">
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

      {/* Documents Sent by Your Teacher */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#9333EA]" />
              <h3 className="text-base sm:text-lg font-bold text-[#172347] dark:text-white">
                Documents Sent by Your Teacher
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F26B3A] border border-orange-200 text-[11px] font-bold">
              <Lock className="w-3 h-3" />
              <span>Web View Only · Downloads Disabled</span>
            </span>
          </div>
          <Link
            to="/student/documents"
            className="text-xs font-bold text-[#172347] dark:text-[#FCD264] hover:underline inline-flex items-center gap-1"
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
                className="p-4 rounded-2xl border border-[#E8EDF3] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone="purple">{doc.docType}</Badge>
                    <p className="text-sm font-bold text-[#172347] dark:text-white truncate">
                      {doc.title}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {doc.description || doc.courseTitle || 'Assigned worksheet'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewDocument(doc)}
                  className="shrink-0 px-3.5 py-2 rounded-xl border border-[#9333EA] text-[#9333EA] hover:bg-purple-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View in Web</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2-Column Row: My Classes + Learning Progress & Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Classes */}
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-[#1A8CB0]" />
              <h3 className="text-base sm:text-lg font-bold text-[#172347] dark:text-white">
                My Classes
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF2F7] dark:bg-slate-800 text-[11px] font-bold text-[#172347] dark:text-slate-200">
              <Clock className="w-3 h-3 text-[#1A8CB0]" />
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
                    className="p-4 rounded-2xl border border-[#E8EDF3] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-bold text-[#172347] dark:text-white truncate">
                        {cls.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(cls.sessionDate)} · {cls.durationMinutes}m
                      </p>
                    </div>
                    {cls.meetingUrl ? (
                      joinable ? (
                        <a
                          href={cls.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 min-h-10 px-4 rounded-xl bg-[#1E9E6A] hover:bg-[#178256] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Class</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          title="Opens 30 minutes before start"
                          className="shrink-0 min-h-10 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 text-xs font-bold cursor-not-allowed"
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
                <BookOpen className="w-5 h-5 text-[#F26B3A]" />
                <h3 className="text-base sm:text-lg font-bold text-[#172347] dark:text-white">
                  Learning Progress &amp; Materials
                </h3>
              </div>
              <Badge tone="amber">{profile.levelLabel}</Badge>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFDF6] dark:bg-slate-900/60 border border-[#FDE8B0] dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {CONTENT_CONFIG.currentModuleLabel}
                </p>
                <p className="text-base font-bold text-[#172347] dark:text-white">
                  {profile.currentModule}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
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

          <div className="pt-2 border-t border-[#E8EDF3] dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Roll No:{' '}
              <span className="font-mono font-bold text-[#172347] dark:text-white">
                {profile.rollNo}
              </span>
            </span>
            <Link
              to="/student/documents"
              className="text-xs font-bold text-[#172347] dark:text-[#FCD264] hover:underline inline-flex items-center gap-1"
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
              <Megaphone className="w-4 h-4 text-[#F26B3A]" />
              <h3 className="text-sm font-bold text-[#172347] dark:text-white">
                Academy Notices
              </h3>
            </div>
            <Link
              to="/student/notices"
              className="text-xs font-bold text-[#172347] dark:text-[#FCD264] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notices.slice(0, 2).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-2xl border border-[#E8EDF3] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/50 space-y-1"
              >
                <p className="text-xs font-bold text-[#172347] dark:text-white">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {n.body}
                </p>
                <p className="text-[10px] text-slate-400">{formatDateShort(n.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
