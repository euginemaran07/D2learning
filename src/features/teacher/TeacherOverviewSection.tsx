import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Eye,
  FileText,
  Lock,
  Megaphone,
  Send,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import type { DocumentDTO, TeacherDashboardDTO } from '@shared/types/domain';
import { api } from '../../lib/api';
import { CONTENT_CONFIG } from '../../config/content';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

interface TeacherOverviewSectionProps {
  onScheduleClass: () => void;
  onUploadDocument: () => void;
  onSendDocument: (doc: DocumentDTO) => void;
  onViewDocument: (doc: DocumentDTO) => void;
}

export const TeacherOverviewSection: React.FC<TeacherOverviewSectionProps> = ({
  onScheduleClass,
  onUploadDocument,
  onSendDocument,
  onViewDocument,
}) => {
  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'overview'],
    queryFn: () => api.get<{ data: TeacherDashboardDTO }>('/teacher/overview'),
  });

  const overview = res?.data;

  return (
    <div className="space-y-6">
      {/* Header Banner Card (Screenshot 8) */}
      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#063a23] dark:text-white">
            Teacher Workspace &amp; Schedule
          </h2>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Monitor live classes, manage teaching documents, and support learner milestones.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="amber" onClick={onUploadDocument}>
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </Button>
          <Button variant="navy" onClick={onScheduleClass}>
            <CalendarPlus className="w-4 h-4" />
            <span>Schedule New Class</span>
          </Button>
        </div>
      </Card>

      {/* 4 Left-Bordered KPI Cards */}
      {isLoading || !overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-[#e2e8f0] dark:border-emerald-900 border-l-4 border-l-[#0f766e] p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Active Students
              </p>
              <span className="w-9 h-9 rounded-xl bg-[#f0faf5] dark:bg-[#082419] flex items-center justify-center text-[#0f766e]">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-[#063a23] dark:text-white mt-2">
              {overview.kpis.activeStudents}
            </p>
            <p className="text-xs text-slate-500 mt-1">Assigned roster learners</p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-[#e2e8f0] dark:border-emerald-900 border-l-4 border-l-[#063a23] p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Live Batches
              </p>
              <span className="w-9 h-9 rounded-xl bg-[#f0faf5] dark:bg-[#082419] flex items-center justify-center text-[#063a23] dark:text-white">
                <CalendarClock className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-[#063a23] dark:text-white mt-2">
              {overview.kpis.liveBatches}
            </p>
            <p className="text-xs text-slate-500 mt-1">Scheduled upcoming sessions</p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-[#e2e8f0] dark:border-emerald-900 border-l-4 border-l-[#fbbf24] p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {CONTENT_CONFIG.teacherModulesKpiLabel}
              </p>
              <span className="w-9 h-9 rounded-xl bg-[#fff7ee] dark:bg-amber-950/50 flex items-center justify-center text-[#c2410c]">
                <BookOpen className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-[#063a23] dark:text-white mt-2">
              {overview.kpis.courseModules}
            </p>
            <p className="text-xs text-slate-500 mt-1">Active curriculum units</p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-[#e2e8f0] dark:border-emerald-900 border-l-4 border-l-[#059669] p-5 shadow-xs">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Attendance Rate
              </p>
              <span className="w-9 h-9 rounded-xl bg-[#f0faf5] dark:bg-emerald-950/50 flex items-center justify-center text-[#059669]">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-bold text-[#063a23] dark:text-white mt-2">
              {overview.kpis.attendanceRatePercent}%
            </p>
            <p className="text-xs text-slate-500 mt-1">Across marked sessions</p>
          </div>
        </div>
      )}

      {/* Today's Live Classrooms Card */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-lg font-bold text-[#063a23] dark:text-white">
              Today&apos;s Live Classrooms
            </h3>
            <Badge tone="green">Live Interactive</Badge>
          </div>
          <Link
            to="/teacher/classes"
            className="text-xs font-bold text-[#063a23] dark:text-amber-300 hover:underline inline-flex items-center gap-1"
          >
            <span>Manage Classes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!overview || overview.todaysClasses.length === 0 ? (
          <EmptyState
            title="No Live Classes Scheduled"
            description="No live sessions are on today's roster yet. Schedule a cohort or 1-on-1 session to notify learners."
            icon={<Video className="w-6 h-6" />}
            action={
              <Button variant="navy" onClick={onScheduleClass}>
                <span>Schedule Your First Class</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {overview.todaysClasses.map((cls) => (
              <div
                key={cls.id}
                className="p-4 rounded-2xl border border-[#e2e8f0] dark:border-emerald-900 bg-[#f0faf5] dark:bg-[#082419] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[#063a23] dark:text-white">
                      {cls.title}
                    </p>
                    <Badge tone="teal">{cls.courseTitle}</Badge>
                    {cls.studentName && <Badge tone="amber">1-on-1: {cls.studentName}</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(cls.sessionDate)} · {cls.durationMinutes} mins
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {cls.meetingUrl && (
                    <a
                      href={cls.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-10 px-4 rounded-xl bg-[#063a23] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#04120c]"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Open Classroom</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Bottom 2-Column Row: Notices + Teaching Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academy & Student Notices */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#ea580c]" />
              <h3 className="text-base font-bold text-[#063a23] dark:text-white">
                Academy &amp; Student Notices
              </h3>
            </div>
            <Link
              to="/teacher/notices"
              className="text-xs font-bold text-[#063a23] dark:text-amber-300 hover:underline inline-flex items-center gap-1"
            >
              <span>Manage Notices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!overview || overview.notices.length === 0 ? (
            <EmptyState
              title="No active notices"
              description="Share module updates, holiday alerts, or practice reminders with students."
              icon={<Megaphone className="w-5 h-5" />}
            />
          ) : (
            <div className="space-y-2.5">
              {overview.notices.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-2xl border border-[#e2e8f0] dark:border-emerald-900 bg-[#f0faf5] dark:bg-[#082419] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#063a23] dark:text-white truncate">
                      {n.title}
                    </p>
                    <Badge tone={n.targetRole === 'all' ? 'amber' : 'slate'}>
                      {n.targetRole}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/80 line-clamp-2">
                    {n.body}
                  </p>
                  <p className="text-[11px] text-slate-400">{formatDateShort(n.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Teaching Documents */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#9333EA]" />
              <h3 className="text-base font-bold text-[#063a23] dark:text-white">
                Teaching Documents
              </h3>
            </div>
            <Link
              to="/teacher/documents"
              className="text-xs font-bold text-[#063a23] dark:text-amber-300 hover:underline inline-flex items-center gap-1"
            >
              <span>Documents Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!overview || overview.documents.length === 0 ? (
            <EmptyState
              title="No teaching worksheets uploaded"
              description="Upload watermarked worksheets and assign them directly to students."
              icon={<FileText className="w-5 h-5" />}
              action={
                <Button variant="amber" size="sm" onClick={onUploadDocument}>
                  Upload Document
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {overview.documents.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-2xl border border-[#e2e8f0] dark:border-emerald-900 bg-[#f0faf5] dark:bg-[#082419] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#063a23] dark:text-white truncate">
                        {doc.title}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <Badge tone="purple">{doc.docType}</Badge>
                        {doc.webViewOnly && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#ea580c] border border-orange-200 text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5" />
                            <span>Web View Only</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDocument(doc)}
                      className="px-3 py-1.5 rounded-xl border border-[#9333EA] text-[#9333EA] hover:bg-purple-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View in Web</span>
                    </button>
                    <Button size="sm" variant="amber" onClick={() => onSendDocument(doc)}>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
