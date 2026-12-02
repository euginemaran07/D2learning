import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  BookOpen,
  CalendarClock,
  GraduationCap,
  Mail,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AdminStatsDTO } from '@shared/types/domain';
import { Badge } from '../../components/ui/Badge';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { api } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { StatCard } from '../portal/StatCard';

interface HorizontalBarChartProps {
  title: string;
  items: { label: string; value: number; colorClass: string }[];
}

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ title, items }) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-xs space-y-4">
      <h3 className="text-base font-extrabold text-slate-950 dark:text-white">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-emerald-200/70">No records yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-emerald-100 capitalize">
                  {item.label}
                </span>
                <span className="text-slate-950 dark:text-white tabular-nums">
                  {item.value}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-emerald-950 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${item.colorClass}`}
                  style={{ width: `${Math.round((item.value / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminOverviewTab: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<{ data: AdminStatsDTO }>('/admin/stats'),
  });

  if (isLoading || !data) {
    return <CardGridSkeleton count={6} />;
  }

  const stats = data.data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Students" value={stats.students} icon={GraduationCap} tone="emerald" />
        <StatCard label="Teachers" value={stats.teachers} icon={Users} tone="teal" />
        <StatCard label="Published Courses" value={stats.activeCourses} icon={BookOpen} tone="emerald" />
        <StatCard
          label="Pending Enrollments"
          value={stats.pendingEnrollments}
          icon={UserCheck}
          tone="orange"
        />
        <StatCard
          label="Open Counseling"
          value={stats.openCounseling}
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Unread Messages"
          value={stats.unreadMessages}
          icon={Mail}
          tone="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          title="Enrollments by Status"
          items={stats.enrollmentsByStatus.map((e) => ({
            label: e.status,
            value: e.count,
            colorClass:
              e.status === 'approved'
                ? 'bg-emerald-600'
                : e.status === 'pending'
                ? 'bg-amber-500'
                : e.status === 'rejected'
                ? 'bg-red-500'
                : 'bg-teal-600',
          }))}
        />
        <HorizontalBarChart
          title="Courses by Category"
          items={stats.coursesByCategory.map((c) => ({
            label: c.category,
            value: c.count,
            colorClass: 'bg-gradient-to-r from-[#063a23] to-[#f07412]',
          }))}
        />
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
            Recent Audit Trail
          </h3>
        </div>
        {stats.recentAudit.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-emerald-200/70">No activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-emerald-900/60">
            {stats.recentAudit.map((entry) => (
              <div
                key={entry.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone="slate">{entry.action}</Badge>
                  <span className="font-semibold text-slate-800 dark:text-emerald-100">
                    {entry.actorEmail ?? 'System'}
                  </span>
                  <span className="text-slate-500 dark:text-emerald-200/60">
                    {entry.entityType}
                    {entry.entityId ? ` #${entry.entityId.slice(0, 8)}` : ''}
                  </span>
                </div>
                <span className="text-slate-400 dark:text-emerald-200/50">
                  {formatDateTime(entry.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
