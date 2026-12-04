import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  IndianRupee,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import type { AdminDashboardDTO } from '@shared/types/domain';
import { api } from '../../lib/api';
import { CONTENT_CONFIG, buildWhatsAppUrl, formatCurrencyInr } from '../../config/content';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/FormControls';
import { KpiCard } from '../../components/ui/KpiCard';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Skeleton } from '../../components/ui/Skeleton';

const LazyTrendsChart = lazy(() => import('./AdminTrendsChart'));

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Time' },
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: '1y', label: 'Past Year' },
  { id: 'custom', label: 'Custom' },
] as const;

interface AdminOverviewSectionProps {
  onOpenUpload: () => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  onOpenUpload,
}) => {
  const [range, setRange] = useState<string>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [activityTab, setActivityTab] = useState<'inquiries' | 'payments'>('inquiries');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-overview', range, customFrom, customTo],
    queryFn: () => {
      const qs = new URLSearchParams({ range });
      if (range === 'custom') {
        if (customFrom) qs.set('from', customFrom);
        if (customTo) qs.set('to', customTo);
      }
      return api.get<{ data: AdminDashboardDTO }>(`/admin/overview?${qs.toString()}`);
    },
  });

  const overview = data?.data;
  const kpis = overview?.kpis;

  return (
    <div className="space-y-6">
      {/* Screenshot 1 Top Card: Academy Overview */}
      <Card className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#063a23] dark:text-white">
            Academy Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-100/80 font-medium">
            {kpis
              ? `${kpis.totalStudents} Student${kpis.totalStudents === 1 ? '' : 's'} • ${kpis.facultyCount} Tutor${kpis.facultyCount === 1 ? '' : 's'} • ${kpis.activeCourses} Active Courses • ${kpis.totalEnrollments} Total Enrollments`
              : 'Loading live academy metrics...'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            loading={isFetching}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </Button>
          <Button variant="amber" size="sm" onClick={onOpenUpload}>
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </Button>
          <Link to="/admin/courses?tab=DOCUMENTS">
            <Button variant="outline" size="sm">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Documents Hub</span>
            </Button>
          </Link>
          <Link to="/admin/courses?tab=DEMO_BOOKINGS">
            <Button variant="navy" size="sm">
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Inquiries ({kpis?.pendingInquiries ?? 0})</span>
            </Button>
          </Link>
        </div>
      </Card>

      {/* Filter Bar */}
      <Card className="p-4 flex flex-wrap items-center gap-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
          FILTER:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#063a23] text-white'
                    : 'bg-[#f0faf5] dark:bg-[#082419] text-slate-600 dark:text-emerald-100/80 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {range === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto pt-2 sm:pt-0">
            <Input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="w-auto min-h-9 py-1 text-xs"
              aria-label="Filter from date"
            />
            <span className="text-xs text-slate-400">to</span>
            <Input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="w-auto min-h-9 py-1 text-xs"
              aria-label="Filter to date"
            />
          </div>
        )}
      </Card>

      {/* 4x2 KPI Grid */}
      {isLoading || !kpis ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <KpiCard
            label="Total Students"
            value={kpis.totalStudents}
            icon={<GraduationCap className="w-5 h-5" />}
            footerLeft="Active Learners"
            footerRightLabel="Manage Students"
            footerRightTo="/admin/students"
          />
          <KpiCard
            label="Faculty & Tutors"
            value={kpis.facultyCount}
            icon={<Users className="w-5 h-5" />}
            footerLeft="Assigned Educators"
            footerRightLabel="Manage Faculty"
            footerRightTo="/admin/teachers"
          />
          <KpiCard
            label={CONTENT_CONFIG.parentAccountsLabel}
            value={kpis.parentAccounts}
            icon={<ShieldCheck className="w-5 h-5" />}
            footerLeft={CONTENT_CONFIG.parentAccountsSubLabel}
            footerRightLabel="Manage Parents"
            footerRightTo="/admin/parents"
          />
          <KpiCard
            label="Total Enrollments"
            value={kpis.totalEnrollments}
            icon={<BookOpen className="w-5 h-5" />}
            footerLeft={`${kpis.activeCourses} Active Courses`}
            footerTag={`+${kpis.enrollmentsInRange} in range`}
          />

          <KpiCard
            label="Today's Classes"
            value={kpis.todaysClasses}
            icon={<CalendarDays className="w-5 h-5" />}
            footerLeft={`${kpis.todaysClasses} upcoming sessions`}
            footerRightLabel="View Schedule"
            footerRightTo="/admin/classes"
          />
          <KpiCard
            label="Fee Collections"
            value={formatCurrencyInr(kpis.feeCollectionsInr)}
            valueClassName="text-[#059669]"
            icon={<IndianRupee className="w-5 h-5 text-[#059669]" />}
            footerLeft={
              <span>
                <span className="text-[#059669] font-bold">{kpis.paidInvoicesCount} paid</span>
                {' · '}
                <span className="text-[#ea580c] font-bold">
                  {kpis.pendingInvoicesCount} pending
                </span>
              </span>
            }
            footerRightLabel="Fees Ledger"
            footerRightTo="/admin/fees"
          />
          <KpiCard
            label="Attendance Rate"
            value={`${kpis.attendanceRatePercent}%`}
            icon={<CheckCircle2 className="w-5 h-5 text-[#0f766e]" />}
            footerLeft={`${kpis.sessionsLogged} sessions logged`}
            footerTag="Educator Portal"
          />
          <KpiCard
            label="Pending Inquiries"
            value={kpis.pendingInquiries}
            icon={<ClipboardList className="w-5 h-5 text-[#ea580c]" />}
            footerLeft="Demo & Admissions"
            footerRightLabel="Review Inquiries"
            footerRightTo="/admin/courses?tab=DEMO_BOOKINGS"
          />
        </div>
      )}

      {/* Screenshot 2: Enrollment & Revenue Trends Chart + Recent Inquiries & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#063a23] dark:text-white">
                Enrollment &amp; Revenue Trends
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Historical breakdown over the past 6 months
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#063a23] dark:text-emerald-100">
                <span className="w-2.5 h-2.5 rounded-full bg-[#063a23] dark:bg-[#fbbf24]" />
                Enrollments
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#059669]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                Revenue ({CONTENT_CONFIG.currencySymbol})
              </span>
            </div>
          </div>

          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <LazyTrendsChart data={overview?.trends ?? []} />
          </Suspense>
        </Card>

        <Card className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#063a23] dark:text-white">
                Recent Inquiries &amp; Activity
              </h2>
              <SegmentedControl
                value={activityTab}
                onChange={setActivityTab}
                options={[
                  {
                    value: 'inquiries',
                    label: `Inquiries (${overview?.recentInquiries.length ?? 0})`,
                  },
                  {
                    value: 'payments',
                    label: `Payments (${overview?.recentPayments.length ?? 0})`,
                  },
                ]}
              />
            </div>

            {activityTab === 'inquiries' ? (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {(overview?.recentInquiries ?? []).map((inq) => (
                  <div
                    key={inq.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-[#e2e8f0] dark:border-emerald-800/80 bg-[#f0faf5] dark:bg-[#082419]/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        initials={inq.fullName.slice(0, 2).toUpperCase()}
                        size="sm"
                        tone="navy"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-bold text-[#063a23] dark:text-white truncate">
                            {inq.fullName}
                          </p>
                          <Badge tone={inq.source === 'admission' ? 'coral' : 'teal'}>
                            {inq.source === 'admission' ? 'Admission' : 'Demo'}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-emerald-100/80 truncate">
                          {CONTENT_CONFIG.studentPrefixLabel}:{' '}
                          {inq.studentName ?? inq.fullName} • {inq.levelCode ?? 'LEVEL_1'}
                        </p>
                        <p className="text-[10px] text-slate-400 tabular-nums">{inq.phone}</p>
                      </div>
                    </div>

                    <a
                      href={buildWhatsAppUrl(
                        inq.phone,
                        `Hello ${inq.fullName}, regarding your inquiry at ${CONTENT_CONFIG.brandName} for ${inq.studentName ?? inq.fullName}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {(overview?.recentPayments ?? []).map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-[#e2e8f0] dark:border-emerald-800/80 bg-[#f0faf5] dark:bg-[#082419]/40"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#063a23] dark:text-white truncate">
                        {inv.studentName ?? inv.studentId}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{inv.description}</p>
                      <p className="text-[10px] font-mono text-slate-400">{inv.receiptNo}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-[#059669] tabular-nums">
                        {formatCurrencyInr(inv.amountInr)}
                      </p>
                      <Badge tone={inv.status === 'paid' ? 'green' : 'amber'}>
                        {inv.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#e2e8f0] dark:border-emerald-900">
            <Link
              to="/admin/courses?tab=DEMO_BOOKINGS"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#063a23] dark:text-amber-300 hover:text-[#ea580c]"
            >
              <span>View Full Inquiries &amp; Admissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Bottom 3 Quick-Link Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#063a23] dark:text-white">
              Course Curriculum &amp; Levels
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit syllabus topics, audience tracks, and pricing
            </p>
          </div>
          <Link to="/admin/courses?tab=COURSES">
            <Button variant="outline" size="sm">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#063a23] dark:text-white">
              Document Upload &amp; Library
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage worksheets, public notes, and view audit logs
            </p>
          </div>
          <Link to="/admin/courses?tab=DOCUMENTS">
            <Button variant="outline" size="sm">
              Library <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#063a23] dark:text-white">
              Contact &amp; Direct Support
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect via academy WhatsApp helpline or review settings
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              CONTENT_CONFIG.whatsappNumber,
              `Hello ${CONTENT_CONFIG.brandName} Support`
            )}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="green" size="sm">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </Button>
          </a>
        </Card>
      </div>
    </div>
  );
};
