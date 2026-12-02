import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  BookOpen,
  CalendarClock,
  Compass,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  UserCog,
} from 'lucide-react';
import type {
  AnnouncementDTO,
  AssignmentDTO,
  EnrollmentDTO,
  NotificationDTO,
  PaginatedResponse,
  SessionDTO,
} from '@shared/types/domain';
import { PageMeta } from '../../components/PageMeta';
import { Badge } from '../../components/ui/Badge';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';
import { api } from '../../lib/api';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { NotificationsPanel } from '../../features/portal/NotificationsPanel';
import { ProfileSecurityPanel } from '../../features/portal/ProfileSecurityPanel';
import { StatCard } from '../../features/portal/StatCard';
import { statusTone } from '../../features/portal/statusTone';
import {
  StudentBrowseTab,
  StudentWorkspaceTab,
} from '../../features/student/StudentWorkspaceTab';
import {
  StudentCounselingTab,
  StudentResourcesTab,
} from '../../features/student/StudentServicesTab';

interface StudentStatsDTO {
  enrolledCount: number;
  pendingEnrollments: number;
  upcomingSessions: number;
  assignmentsCount: number;
  counselingCount: number;
}

export const StudentPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'overview';

  const { data: statsData } = useQuery({
    queryKey: ['student-stats'],
    queryFn: () => api.get<{ data: StudentStatsDTO }>('/student/stats'),
  });
  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<{ data: NotificationDTO[]; unreadCount: number }>('/notifications'),
  });
  const { data: enrollmentsData } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: () => api.get<PaginatedResponse<EnrollmentDTO>>('/enrollments?limit=50'),
  });
  const { data: sessionsData } = useQuery({
    queryKey: ['student-sessions'],
    queryFn: () => api.get<PaginatedResponse<SessionDTO>>('/sessions?limit=10'),
  });
  const { data: assignmentsData } = useQuery({
    queryKey: ['student-overview-assignments'],
    queryFn: () => api.get<PaginatedResponse<AssignmentDTO>>('/assignments?limit=10'),
  });
  const { data: announcementsData } = useQuery({
    queryKey: ['student-announcements'],
    queryFn: () => api.get<{ data: AnnouncementDTO[] }>('/announcements'),
  });

  const unread = notifData?.unreadCount ?? 0;

  const STUDENT_TABS: PortalNavItem[] = [
    { id: 'overview', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'workspace', label: 'Course Workspace', icon: GraduationCap },
    { id: 'browse', label: 'Browse & Enroll', icon: Compass },
    { id: 'counseling', label: 'Book Counseling', icon: CalendarClock },
    { id: 'resources', label: 'Resource Library', icon: FolderKanban },
    { id: 'notifications', label: 'Notifications', icon: Bell, badgeCount: unread },
    { id: 'profile', label: 'Profile & Security', icon: UserCog },
  ];

  const currentNav = STUDENT_TABS.find((t) => t.id === activeTab) ?? STUDENT_TABS[0]!;
  const stats = statsData?.data;

  return (
    <>
      <PageMeta
        title={`Student Portal · ${currentNav.label}`}
        description="D2 Learning Root Academy learner workspace."
      />
      <PortalLayout
        portalTitle="Learner Portal"
        portalRoleLabel="STUDENT"
        navItems={STUDENT_TABS}
        activeTab={currentNav.id}
        onSelectTab={(tab) => setSearchParams({ tab })}
        breadcrumb={currentNav.label}
        unreadNotifications={unread}
      >
        {currentNav.id === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Enrolled Courses"
                value={stats?.enrolledCount ?? 0}
                icon={BookOpen}
                tone="emerald"
                helper={`${stats?.pendingEnrollments ?? 0} pending review`}
              />
              <StatCard
                label="Upcoming Sessions"
                value={stats?.upcomingSessions ?? 0}
                icon={CalendarClock}
                tone="teal"
              />
              <StatCard
                label="Assignments"
                value={stats?.assignmentsCount ?? 0}
                icon={GraduationCap}
                tone="orange"
              />
              <StatCard
                label="Counseling Calls"
                value={stats?.counselingCount ?? 0}
                icon={CalendarClock}
                tone="amber"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
                <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                  Enrolled Courses & Progress
                </h3>
                {(enrollmentsData?.data ?? []).length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No enrollments yet. Visit Browse & Enroll to join a cohort!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {(enrollmentsData?.data ?? []).map((e) => (
                      <div key={e.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-slate-900 dark:text-white">{e.courseTitle}</span>
                          <Badge tone={statusTone(e.status)}>{e.status}</Badge>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-emerald-950 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${e.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
                <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                  Upcoming Sessions & Deadlines
                </h3>
                <div className="space-y-3">
                  {(sessionsData?.data ?? []).slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className="rounded-2xl bg-slate-50 dark:bg-emerald-950/60 p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{s.title}</p>
                        <p className="text-slate-500">{s.courseTitle}</p>
                      </div>
                      <Badge tone="teal">{formatDateTime(s.sessionDate)}</Badge>
                    </div>
                  ))}
                  {(assignmentsData?.data ?? []).slice(0, 3).map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl bg-orange-50/60 dark:bg-orange-950/30 p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{a.title}</p>
                        <p className="text-slate-500">{a.courseTitle}</p>
                      </div>
                      <Badge tone="amber">Due {formatDateShort(a.dueDate)}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-3">
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                Announcements
              </h3>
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
        )}

        {currentNav.id === 'workspace' && <StudentWorkspaceTab />}
        {currentNav.id === 'browse' && <StudentBrowseTab />}
        {currentNav.id === 'counseling' && <StudentCounselingTab />}
        {currentNav.id === 'resources' && <StudentResourcesTab />}
        {currentNav.id === 'notifications' && <NotificationsPanel />}
        {currentNav.id === 'profile' && <ProfileSecurityPanel />}
      </PortalLayout>
    </>
  );
};

export default StudentPortalPage;
