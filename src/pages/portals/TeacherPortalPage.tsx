import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  BookOpen,
  CalendarClock,
  ClipboardList,
  FileCheck,
  LayoutDashboard,
  UserCog,
} from 'lucide-react';
import type { AnnouncementDTO } from '@shared/types/domain';
import { PageMeta } from '../../components/PageMeta';
import { Badge } from '../../components/ui/Badge';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';
import { api } from '../../lib/api';
import { formatDateShort } from '../../lib/format';
import { NotificationsPanel } from '../../features/portal/NotificationsPanel';
import { ProfileSecurityPanel } from '../../features/portal/ProfileSecurityPanel';
import { StatCard } from '../../features/portal/StatCard';
import { TeacherCoursesTab } from '../../features/teacher/TeacherCoursesTab';
import {
  TeacherAssignmentsTab,
  TeacherCounselingTab,
} from '../../features/teacher/TeacherWorkTab';

interface TeacherStatsDTO {
  coursesCount: number;
  upcomingSessionsCount: number;
  pendingSubmissions: number;
  assignedCounseling: number;
}

const TEACHER_TABS: PortalNavItem[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses & Attendance', icon: BookOpen },
  { id: 'assignments', label: 'Assignments & Grading', icon: ClipboardList },
  { id: 'counseling', label: 'Mentoring & Counseling', icon: CalendarClock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile & Availability', icon: UserCog },
];

export const TeacherPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'overview';

  const { data: statsData } = useQuery({
    queryKey: ['teacher-stats'],
    queryFn: () => api.get<{ data: TeacherStatsDTO }>('/teacher/stats'),
  });

  const { data: announcementsData } = useQuery({
    queryKey: ['teacher-announcements'],
    queryFn: () => api.get<{ data: AnnouncementDTO[] }>('/announcements'),
  });

  const currentNav = TEACHER_TABS.find((t) => t.id === activeTab) ?? TEACHER_TABS[0]!;
  const stats = statsData?.data;

  return (
    <>
      <PageMeta
        title={`Faculty Portal · ${currentNav.label}`}
        description="D2 Learning Root Academy teacher and mentor workspace."
      />
      <PortalLayout
        portalTitle="Faculty Workspace"
        portalRoleLabel="TEACHER"
        navItems={TEACHER_TABS}
        activeTab={currentNav.id}
        onSelectTab={(tab) => setSearchParams({ tab })}
        breadcrumb={currentNav.label}
      >
        {currentNav.id === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="My Courses"
                value={stats?.coursesCount ?? 0}
                icon={BookOpen}
                tone="emerald"
              />
              <StatCard
                label="Upcoming Sessions"
                value={stats?.upcomingSessionsCount ?? 0}
                icon={CalendarClock}
                tone="teal"
              />
              <StatCard
                label="Pending Grading"
                value={stats?.pendingSubmissions ?? 0}
                icon={FileCheck}
                tone="orange"
              />
              <StatCard
                label="Assigned Counseling"
                value={stats?.assignedCounseling ?? 0}
                icon={CalendarClock}
                tone="amber"
              />
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                Academy & Faculty Announcements
              </h3>
              <div className="space-y-3">
                {(announcementsData?.data ?? []).slice(0, 5).map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-2xl bg-slate-50 dark:bg-emerald-950/50 p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {ann.title}
                      </span>
                      <Badge tone="emerald">{formatDateShort(ann.createdAt)}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-emerald-200/80">{ann.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentNav.id === 'courses' && <TeacherCoursesTab />}
        {currentNav.id === 'assignments' && <TeacherAssignmentsTab />}
        {currentNav.id === 'counseling' && <TeacherCounselingTab />}
        {currentNav.id === 'notifications' && <NotificationsPanel />}
        {currentNav.id === 'profile' && <ProfileSecurityPanel />}
      </PortalLayout>
    </>
  );
};

export default TeacherPortalPage;
