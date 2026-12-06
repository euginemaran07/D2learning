import React, { useState } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  Image,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  Settings,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import { Button } from '../../components/ui/Button';
import { AdminCourseManagementSection } from '../../features/admin/AdminCourseManagementSection';
import {
  AdminClassesSection,
  AdminFeesSection,
  AdminHeroSlidesSection,
  AdminNoticesSection,
  AdminSettingsSection,
} from '../../features/admin/AdminOperationsSection';
import { AdminOverviewSection } from '../../features/admin/AdminOverviewSection';
import { AdminRosterSection } from '../../features/admin/AdminRosterSection';
import { UploadDocumentModal } from '../../features/portal/UploadDocumentModal';
import {
  ReferencePortalShell,
  type SidebarNavGroup,
} from '../../layouts/ReferencePortalShell';

const SIDEBAR_GROUPS: SidebarNavGroup[] = [
  {
    heading: 'OVERVIEW',
    items: [
      {
        to: '/admin/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard className="w-4 h-4" />,
        end: true,
      },
    ],
  },
  {
    heading: 'REGISTRATIONS & INQUIRIES',
    items: [
      {
        to: '/admin/courses?tab=ADMISSIONS',
        label: 'Course Registrations',
        icon: <UserCheck className="w-4 h-4" />,
      },
      {
        to: '/admin/courses?tab=DEMO_BOOKINGS',
        label: 'Demo Bookings',
        icon: <ClipboardList className="w-4 h-4" />,
      },
    ],
  },
  {
    heading: 'ACADEMICS & TRAINING',
    items: [
      {
        to: '/admin/courses?tab=COURSES',
        label: 'Course Management',
        icon: <BookOpen className="w-4 h-4" />,
      },
      {
        to: '/admin/courses?tab=TIMINGS',
        label: 'Class Timings & Slots',
        icon: <CalendarClock className="w-4 h-4" />,
      },
      {
        to: '/admin/courses?tab=DOCUMENTS',
        label: 'Document Upload & Hub',
        icon: <FolderOpen className="w-4 h-4" />,
      },
      {
        to: '/admin/classes',
        label: 'Classes & Live Sessions',
        icon: <CalendarDays className="w-4 h-4" />,
      },
    ],
  },
  {
    heading: 'PEOPLE & ROSTER',
    items: [
      {
        to: '/admin/students',
        label: 'Students',
        icon: <GraduationCap className="w-4 h-4" />,
      },
      {
        to: '/admin/parents',
        label: 'Parents',
        icon: <ShieldCheck className="w-4 h-4" />,
      },
      {
        to: '/admin/teachers',
        label: 'Teachers',
        icon: <Users className="w-4 h-4" />,
      },
    ],
  },
  {
    heading: 'OPERATIONS',
    items: [
      {
        to: '/admin/fees',
        label: 'Fees & Payments',
        icon: <IndianRupee className="w-4 h-4" />,
      },
      {
        to: '/admin/notices',
        label: 'Notice Board',
        icon: <Megaphone className="w-4 h-4" />,
      },
      {
        to: '/admin/slides',
        label: 'Hero Slides',
        icon: <Image className="w-4 h-4" />,
      },
      {
        to: '/admin/settings',
        label: 'Site Content & Settings',
        icon: <Settings className="w-4 h-4" />,
      },
    ],
  },
];

function pageLabelForPath(pathname: string, search: string): string {
  if (pathname.includes('/courses')) {
    if (search.includes('ADMISSIONS')) return 'Course Registrations';
    if (search.includes('DEMO_BOOKINGS')) return 'Demo Bookings';
    if (search.includes('DOCUMENTS')) return 'Documents Hub';
    if (search.includes('TIMINGS')) return 'Class Timings';
    return 'Course Management';
  }
  if (pathname.includes('/students')) return 'Students Roster';
  if (pathname.includes('/parents')) return 'Parent Accounts';
  if (pathname.includes('/teachers')) return 'Teachers & Faculty';
  if (pathname.includes('/fees')) return 'Fees & Payments';
  if (pathname.includes('/notices')) return 'Notice Board';
  if (pathname.includes('/classes')) return 'Classes & Live Sessions';
  if (pathname.includes('/slides')) return 'Hero Slides';
  if (pathname.includes('/settings')) return 'Site Settings';
  return 'Dashboard';
}

export const AdminPortalPage: React.FC = () => {
  const [uploadOpen, setUploadOpen] = useState(false);
  const location = useLocation();
  const pageTitle = pageLabelForPath(location.pathname, location.search);

  return (
    <>
      <PageMeta
        title={`Admin Portal · ${pageTitle}`}
        description="D2 Learning Root Academy Administration Console."
      />
      <ReferencePortalShell
        variant="admin"
        groups={SIDEBAR_GROUPS}
        topbarLeft={
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <span className="text-[var(--text-muted)] font-semibold">Admin Portal</span>
            <span className="text-[var(--border-default)]">/</span>
            <span className="font-display truncate">{pageTitle}</span>
          </div>
        }
        topbarRightExtra={
          <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </Button>
        }
      >
        <Routes>
          <Route
            path="dashboard"
            element={<AdminOverviewSection onOpenUpload={() => setUploadOpen(true)} />}
          />
          <Route
            path="courses"
            element={<AdminCourseManagementSection onOpenUpload={() => setUploadOpen(true)} />}
          />
          <Route path="students" element={<AdminRosterSection roleView="student" />} />
          <Route path="parents" element={<AdminRosterSection roleView="parent" />} />
          <Route path="teachers" element={<AdminRosterSection roleView="teacher" />} />
          <Route path="fees" element={<AdminFeesSection />} />
          <Route path="notices" element={<AdminNoticesSection />} />
          <Route path="classes" element={<AdminClassesSection />} />
          <Route path="slides" element={<AdminHeroSlidesSection />} />
          <Route path="settings" element={<AdminSettingsSection />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </ReferencePortalShell>

      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </>
  );
};

export default AdminPortalPage;
