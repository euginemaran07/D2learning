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
    <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 shadow-[var(--shadow-card)] space-y-4">
      <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">No records yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--text-body)] capitalize">{item.label}</span>
                <span className="text-[var(--text-primary)] tabular-nums">{item.value}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--surface-tint)] overflow-hidden">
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
        <StatCard
          label="Students"
          value={stats.students}
          icon={GraduationCap}
          tone="emerald"
        />
        <StatCard label="Teachers" value={stats.teachers} icon={Users} tone="teal" />
        <StatCard
          label="Published Courses"
          value={stats.activeCourses}
          icon={BookOpen}
          tone="emerald"
        />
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
                ? 'bg-[var(--accent-primary)]'
                : e.status === 'pending'
                  ? 'bg-[var(--accent-secondary)]'
                  : e.status === 'rejected'
                    ? 'bg-[var(--danger-solid)]'
                    : 'bg-[var(--accent-soft)]',
          }))}
        />
        <HorizontalBarChart
          title="Courses by Category"
          items={stats.coursesByCategory.map((c) => ({
            label: c.category,
            value: c.count,
            colorClass: 'bg-gradient-to-r from-[var(--green-800)] to-[var(--green-500)]',
          }))}
        />
      </div>

      <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 shadow-[var(--shadow-card)] space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--accent-primary)]" />
          <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
            Recent Audit Trail
          </h3>
        </div>
        {stats.recentAudit.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {stats.recentAudit.map((entry) => (
              <div
                key={entry.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone="slate">{entry.action}</Badge>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {entry.actorEmail ?? 'System'}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {entry.entityType}
                    {entry.entityId ? ` #${entry.entityId.slice(0, 8)}` : ''}
                  </span>
                </div>
                <span className="text-[var(--text-muted)]">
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
