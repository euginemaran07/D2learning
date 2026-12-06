import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Megaphone,
  MessageCircle,
  Receipt,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';
import type { ParentChildSummaryDTO } from '@shared/types/domain';
import { CONTENT_CONFIG, buildWhatsAppUrl, formatCurrencyInr } from '../../config/content';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBadge } from '../../components/ui/ProgressBadge';
import { Table, type ColumnDef } from '../../components/ui/Table';

interface ParentChildProps {
  childSummary: ParentChildSummaryDTO;
  onOpenReceipt: (invoiceId: string) => void;
}

/* Parent Overview (Screenshot 10) */
export const ParentOverviewSection: React.FC<ParentChildProps> = ({
  childSummary,
  onOpenReceipt,
}) => {
  const {
    student,
    attendancePercent,
    sessionsLogged,
    pendingHomeworkCount,
    latestInvoice,
    todaysClasses,
  } = childSummary;

  const studentDisplayName = student.studentName || 'Student';
  const whatsappHref = buildWhatsAppUrl(
    CONTENT_CONFIG.whatsappNumber,
    `Hello ${CONTENT_CONFIG.brandName} Support, I am writing regarding ${CONTENT_CONFIG.studentPrefixLabel}: ${studentDisplayName} (${student.rollNo}).`
  );

  return (
    <div className="space-y-6">
      {/* Student Profile Card */}
      <Card className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar
            initials={studentDisplayName
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() ?? '')
              .join('')}
            size="lg"
            tone="teal"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] truncate">
                {studentDisplayName}
              </h2>
              <Badge tone="green">Active Student</Badge>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-tint)] border border-[var(--border-subtle)] font-mono text-xs font-bold text-[var(--text-primary)]">
                {student.rollNo}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)]">
              {student.courseTitle || student.levelLabel} · Faculty:{' '}
              <span className="font-semibold text-[var(--text-primary)]">
                {student.teacherName || 'Assigned Faculty'}
              </span>
            </p>
          </div>
        </div>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 min-h-11 px-4 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--surface-tint)] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Contact support</span>
        </a>
      </Card>

      {/* Today's Classes Strip */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface-tint)]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-secondary)] shrink-0">
            <Video className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            {todaysClasses.length === 0 ? (
              <>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  No Live Classes Scheduled Today
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Upcoming sessions and classroom timings are visible in Class Schedule.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {todaysClasses.length} Live Session(s) Scheduled Today —{' '}
                  {todaysClasses[0]?.title}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Starts {formatDateTime(todaysClasses[0]!.sessionDate)}
                </p>
              </>
            )}
          </div>
        </div>
        <Link
          to="/parent/classes"
          className="shrink-0 text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
        >
          <span>View Class Schedule</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </Card>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between gap-3 border-l-4 border-l-[var(--accent-primary)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Class Attendance
            </p>
            <span className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] flex items-center justify-center text-[var(--accent-primary)]">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-[var(--accent-primary)]">
            {attendancePercent}%
          </p>
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">{sessionsLogged} sessions logged</span>
            <Link
              to="/parent/attendance"
              className="font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>History</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-3 border-l-4 border-l-[var(--accent-secondary)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Current Level
            </p>
            <span className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] flex items-center justify-center text-[var(--accent-secondary)]">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-[var(--text-primary)] truncate">
            {student.levelLabel}
          </p>
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">
              {student.completedModules}/{student.totalModules}{' '}
              {CONTENT_CONFIG.moduleUnitLabel}
            </span>
            <span className="font-bold text-[var(--accent-primary)]">On Track</span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-3 border-l-4 border-l-[var(--accent-soft)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Homework &amp; Practice
            </p>
            <span className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] flex items-center justify-center text-[var(--accent-primary)]">
              <ClipboardList className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-[var(--text-primary)]">
            {pendingHomeworkCount}
          </p>
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Pending tasks</span>
            <Link
              to="/parent/homework"
              className="font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>View Tasks</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-3 border-l-4 border-l-[var(--accent-highlight)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Tuition Status
            </p>
            <span className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] flex items-center justify-center text-[var(--accent-secondary)]">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-3xl font-bold capitalize text-[var(--accent-primary)]">
            {latestInvoice ? latestInvoice.status : 'Up to date'}
          </p>
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">
              {latestInvoice ? formatCurrencyInr(latestInvoice.amountInr) : 'No balance'}
            </span>
            {latestInvoice ? (
              <button
                type="button"
                onClick={() => onOpenReceipt(latestInvoice.id)}
                className="font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
              >
                <span>View Official Receipt</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <Link
                to="/parent/receipts"
                className="font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
              >
                <span>Receipts</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </Card>
      </div>

      {/* Curriculum Milestone Section */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CURRICULUM MILESTONE</span>
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              What {studentDisplayName} is Learning This Week
            </h3>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {CONTENT_CONFIG.currentModuleLabel}:{' '}
              <span className="font-bold text-[var(--text-primary)]">
                {student.currentModule}
              </span>
            </p>
          </div>
          <ProgressBadge
            completed={student.completedModules}
            total={student.totalModules}
            size={68}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
              {CONTENT_CONFIG.focusTopicsLabel}
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
              {student.focusTopics || 'Core module concepts and guided examples.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              {CONTENT_CONFIG.practiceTasksLabel}
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
              {student.practiceTasks || 'Short daily practice drills from the study sheet.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-strong)] space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              {CONTENT_CONFIG.homeSupportTipLabel}
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
              {student.homeSupportTip ||
                'Ask your learner to explain today’s topic in their own words.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

/* Parent Sub-Views (Read-Only) */
export const ParentNoticesSection: React.FC<{ childSummary: ParentChildSummaryDTO }> = ({
  childSummary,
}) => (
  <Card className="p-6 space-y-4">
    <div className="flex items-center gap-2">
      <Megaphone className="w-5 h-5 text-[var(--accent-secondary)]" />
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        Academy Notice Board
      </h3>
    </div>
    {childSummary.notices.length === 0 ? (
      <EmptyState
        title="No notices yet"
        description="Updates from teachers and academy administration appear here."
        icon={<Megaphone className="w-5 h-5" />}
      />
    ) : (
      <div className="space-y-3">
        {childSummary.notices.map((n) => (
          <div
            key={n.id}
            className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[var(--text-primary)]">{n.title}</p>
              <span className="text-[11px] text-[var(--text-muted)]">
                {formatDateShort(n.createdAt)}
              </span>
            </div>
            <p className="text-xs text-[var(--text-body)]">{n.body}</p>
          </div>
        ))}
      </div>
    )}
  </Card>
);

export const ParentClassesSection: React.FC<{ childSummary: ParentChildSummaryDTO }> = ({
  childSummary,
}) => (
  <Card className="p-6 space-y-4">
    <div className="flex items-center gap-2">
      <CalendarClock className="w-5 h-5 text-[var(--accent-secondary)]" />
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        Live Classes &amp; Schedule ({childSummary.student.studentName})
      </h3>
    </div>
    {childSummary.upcomingClasses.length === 0 ? (
      <EmptyState
        title="No live classes scheduled"
        description="Upcoming class timings for your child will appear here."
        icon={<Video className="w-5 h-5" />}
      />
    ) : (
      <div className="space-y-3">
        {childSummary.upcomingClasses.map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">{c.title}</p>
              <p className="text-xs text-[var(--text-muted)]">
                {formatDateTime(c.sessionDate)} · {c.durationMinutes} mins
              </p>
            </div>
            <Badge tone="teal">{c.courseTitle || 'Live Class'}</Badge>
          </div>
        ))}
      </div>
    )}
  </Card>
);

export const ParentHomeworkSection: React.FC<{ childSummary: ParentChildSummaryDTO }> = ({
  childSummary,
}) => (
  <Card className="p-6 space-y-4">
    <div className="flex items-center gap-2">
      <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" />
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        Homework &amp; Practice ({childSummary.student.studentName})
      </h3>
    </div>
    {childSummary.assignments.length === 0 ? (
      <EmptyState
        title="No homework tasks posted"
        description="Weekly practice sheets and homework due dates appear here."
        icon={<ClipboardList className="w-5 h-5" />}
      />
    ) : (
      <div className="space-y-3">
        {childSummary.assignments.map((a) => (
          <div
            key={a.id}
            className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[var(--text-primary)]">{a.title}</p>
              <Badge tone="amber">Due {formatDateShort(a.dueDate)}</Badge>
            </div>
            <p className="text-xs text-[var(--text-body)]">{a.description}</p>
          </div>
        ))}
      </div>
    )}
  </Card>
);

export const ParentAttendanceSection: React.FC<{ childSummary: ParentChildSummaryDTO }> = ({
  childSummary,
}) => {
  const cols: ColumnDef<(typeof childSummary.attendanceRecords)[number]>[] = [
    {
      key: 'date',
      header: 'Session Date',
      render: (a) => (
        <span className="text-xs font-medium">{formatDateShort(a.markedAt)}</span>
      ),
    },
    {
      key: 'sessionId',
      header: 'Session',
      render: (a) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {a.sessionId.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => (
        <Badge tone={a.status === 'present' ? 'green' : a.status === 'late' ? 'amber' : 'red'}>
          {a.status}
        </Badge>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[var(--accent-primary)]" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Attendance Log ({childSummary.attendancePercent}%)
          </h3>
        </div>
        <Badge tone="green">{childSummary.sessionsLogged} sessions logged</Badge>
      </div>
      <Table
        columns={cols}
        data={childSummary.attendanceRecords}
        rowKey={(a) => a.id}
        emptyState={
          <EmptyState
            title="No attendance records logged yet"
            description="Attendance marks appear here after live sessions."
            icon={<UserCheck className="w-5 h-5" />}
          />
        }
      />
    </Card>
  );
};

export const ParentReceiptsSection: React.FC<ParentChildProps> = ({
  childSummary,
  onOpenReceipt,
}) => {
  const cols: ColumnDef<(typeof childSummary.invoices)[number]>[] = [
    {
      key: 'receiptNo',
      header: 'Receipt No',
      render: (i) => <span className="font-mono text-xs font-bold">{i.receiptNo}</span>,
    },
    {
      key: 'desc',
      header: 'Description',
      render: (i) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">
            {i.courseTitle || i.description}
          </p>
          <p className="text-xs text-[var(--text-muted)]">Due {formatDateShort(i.dueDate)}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (i) => <span className="font-bold">{formatCurrencyInr(i.amountInr)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => (
        <Badge
          tone={i.status === 'paid' ? 'green' : i.status === 'pending' ? 'amber' : 'slate'}
        >
          {i.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (i) => (
        <Button size="sm" variant="navy" onClick={() => onOpenReceipt(i.id)}>
          <Receipt className="w-3.5 h-3.5" />
          <span>Official Receipt</span>
        </Button>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Tuition &amp; Official Receipts ({childSummary.student.studentName})
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          View tuition payment statuses and print official academy receipts.
        </p>
      </div>
      <Table
        columns={cols}
        data={childSummary.invoices}
        rowKey={(i) => i.id}
        emptyState={
          <EmptyState
            title="No tuition invoices found"
            description="Official tuition receipts will appear here."
            icon={<IndianRupee className="w-5 h-5" />}
          />
        }
      />
    </Card>
  );
};
