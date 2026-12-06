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
import { KpiCard } from '../../components/ui/KpiCard';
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
      {/* Header Banner Card */}
      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Teacher Workspace &amp; Schedule
          </h2>
          <p className="text-sm font-medium text-[var(--text-muted)] mt-1">
            Monitor live classes, manage teaching documents, and support learner milestones.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={onUploadDocument}>
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </Button>
          <Button variant="primary" onClick={onScheduleClass}>
            <CalendarPlus className="w-4 h-4" />
            <span>Schedule New Class</span>
          </Button>
        </div>
      </Card>

      {/* 4 Unified KPI Cards */}
      {isLoading || !overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Active Students"
            value={overview.kpis.activeStudents}
            icon={<Users className="w-5 h-5" />}
            leftAccentColor="green"
            footerLeft="Assigned roster learners"
          />
          <KpiCard
            label="Live Batches"
            value={overview.kpis.liveBatches}
            icon={<CalendarClock className="w-5 h-5" />}
            leftAccentColor="navy"
            footerLeft="Scheduled upcoming sessions"
          />
          <KpiCard
            label={CONTENT_CONFIG.teacherModulesKpiLabel}
            value={overview.kpis.courseModules}
            icon={<BookOpen className="w-5 h-5" />}
            leftAccentColor="blue"
            footerLeft="Active curriculum units"
          />
          <KpiCard
            label="Attendance Rate"
            value={`${overview.kpis.attendanceRatePercent}%`}
            icon={<CheckCircle2 className="w-5 h-5" />}
            leftAccentColor="amber"
            footerLeft="Across marked sessions"
          />
        </div>
      )}

      {/* Today's Live Classrooms Card */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Today&apos;s Live Classrooms
            </h3>
            <Badge tone="green">Live Interactive</Badge>
          </div>
          <Link
            to="/teacher/classes"
            className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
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
              <Button variant="primary" onClick={onScheduleClass}>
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
                className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{cls.title}</p>
                    <Badge tone="teal">{cls.courseTitle}</Badge>
                    {cls.studentName && <Badge tone="amber">1-on-1: {cls.studentName}</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatDateTime(cls.sessionDate)} · {cls.durationMinutes} mins
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {cls.meetingUrl && (
                    <a
                      href={cls.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-10 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5"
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
              <Megaphone className="w-4 h-4 text-[var(--accent-secondary)]" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Academy &amp; Student Notices
              </h3>
            </div>
            <Link
              to="/teacher/notices"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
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
                  className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                      {n.title}
                    </p>
                    <Badge tone={n.targetRole === 'all' ? 'amber' : 'slate'}>
                      {n.targetRole}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--text-body)] line-clamp-2">{n.body}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {formatDateShort(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Teaching Documents */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Teaching Documents
              </h3>
            </div>
            <Link
              to="/teacher/documents"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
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
                <Button variant="secondary" size="sm" onClick={onUploadDocument}>
                  Upload Document
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {overview.documents.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {doc.title}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <Badge tone="green">{doc.docType}</Badge>
                        {doc.webViewOnly && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface-card)] text-[var(--accent-primary)] border border-[var(--border-default)] text-[10px] font-bold">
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
                      className="px-3 py-1.5 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View in Web</span>
                    </button>
                    <Button size="sm" variant="primary" onClick={() => onSendDocument(doc)}>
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
