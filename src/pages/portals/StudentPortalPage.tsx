import React, { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FolderOpen,
  LayoutDashboard,
  Megaphone,
  UserCog,
  Video,
} from 'lucide-react';
import type { DocumentDTO } from '@shared/types/domain';
import { useAuth } from '../../app/AuthContext';
import { PageMeta } from '../../components/PageMeta';
import { SecureDocumentModal } from '../../components/SecureDocumentModal';
import { Avatar } from '../../components/ui/Avatar';
import { ProfileSecurityPanel } from '../../features/portal/ProfileSecurityPanel';
import { StudentOverviewSection } from '../../features/student/StudentOverviewSection';
import {
  StudentAssignmentsSection,
  StudentAttendanceSection,
  StudentDocumentsSection,
  StudentNoticesSection,
  StudentScheduleSection,
} from '../../features/student/StudentSubSections';
import {
  ReferencePortalShell,
  type SidebarNavGroup,
} from '../../layouts/ReferencePortalShell';

const STUDENT_GROUPS: SidebarNavGroup[] = [
  {
    items: [
      {
        to: '/student/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard className="w-4 h-4" />,
        end: true,
      },
      {
        to: '/student/documents',
        label: 'Documents & Materials',
        icon: <FolderOpen className="w-4 h-4" />,
      },
      {
        to: '/student/schedule',
        label: 'My Classes & Schedule',
        icon: <CalendarClock className="w-4 h-4" />,
      },
      {
        to: '/student/meetings',
        label: 'Live Meetings',
        icon: <Video className="w-4 h-4" />,
      },
      {
        to: '/student/assignments',
        label: 'Homework & Practice',
        icon: <ClipboardCheck className="w-4 h-4" />,
      },
      {
        to: '/student/attendance',
        label: 'Attendance',
        icon: <CheckCircle2 className="w-4 h-4" />,
      },
      {
        to: '/student/notices',
        label: 'Notice Board',
        icon: <Megaphone className="w-4 h-4" />,
      },
      {
        to: '/student/profile',
        label: 'Profile & Security',
        icon: <UserCog className="w-4 h-4" />,
      },
    ],
  },
];

function studentPageTitle(pathname: string): string {
  if (pathname.includes('/documents')) return 'Documents & Materials';
  if (pathname.includes('/schedule')) return 'My Classes & Schedule';
  if (pathname.includes('/meetings')) return 'Live Meetings';
  if (pathname.includes('/assignments')) return 'Homework & Practice';
  if (pathname.includes('/attendance')) return 'Attendance';
  if (pathname.includes('/notices')) return 'Notice Board';
  if (pathname.includes('/profile')) return 'Profile & Security';
  return 'Dashboard';
}

export const StudentPortalPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [viewDoc, setViewDoc] = useState<DocumentDTO | null>(null);

  const firstName = user?.name.split(' ')[0] ?? 'Learner';
  const subTitle = studentPageTitle(location.pathname);

  return (
    <>
      <PageMeta
        title={`Learner Portal · ${subTitle}`}
        description="D2 Learning Root Academy Student Learning Portal."
      />
      <ReferencePortalShell
        variant="student"
        groups={STUDENT_GROUPS}
        sidebarHeaderExtra={
          user ? (
            <div className="p-3 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] flex items-center gap-3">
              <Avatar initials={user.avatarInitials} size="sm" tone="navy" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                  {user.name}
                </p>
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Student Learner
                </p>
              </div>
            </div>
          ) : null
        }
        topbarLeft={
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
              Welcome, {firstName}! 👋
            </h1>
            <p className="text-xs font-medium text-[var(--text-muted)]">{subTitle}</p>
          </div>
        }
      >
        <Routes>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <StudentOverviewSection firstName={firstName} onViewDocument={setViewDoc} />
            }
          />
          <Route
            path="documents"
            element={<StudentDocumentsSection onViewDocument={setViewDoc} />}
          />
          <Route
            path="schedule"
            element={<StudentScheduleSection title="My Classes & Weekly Schedule" />}
          />
          <Route
            path="meetings"
            element={<StudentScheduleSection title="Live Classroom Meetings" />}
          />
          <Route path="assignments" element={<StudentAssignmentsSection />} />
          <Route path="attendance" element={<StudentAttendanceSection />} />
          <Route path="notices" element={<StudentNoticesSection />} />
          <Route path="profile" element={<ProfileSecurityPanel />} />
          <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
        </Routes>

        <SecureDocumentModal document={viewDoc} onClose={() => setViewDoc(null)} />
      </ReferencePortalShell>
    </>
  );
};

export default StudentPortalPage;
