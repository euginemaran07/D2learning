import React, { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckSquare,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  UserCheck,
  UserCog,
} from 'lucide-react';
import type { DocumentDTO } from '@shared/types/domain';
import { PageMeta } from '../../components/PageMeta';
import { SecureDocumentModal } from '../../components/SecureDocumentModal';
import { Button } from '../../components/ui/Button';
import { ProfileSecurityPanel } from '../../features/portal/ProfileSecurityPanel';
import { SendDocumentModal } from '../../features/portal/SendDocumentModal';
import { UploadDocumentModal } from '../../features/portal/UploadDocumentModal';
import { ScheduleClassModal } from '../../features/teacher/ScheduleClassModal';
import {
  TeacherAssignmentsSection,
  TeacherAttendanceSection,
  TeacherClassesSection,
  TeacherDocumentsSection,
  TeacherRegistrationsSection,
  TeacherTimingsSection,
} from '../../features/teacher/TeacherAcademicSections';
import { TeacherOverviewSection } from '../../features/teacher/TeacherOverviewSection';
import {
  TeacherFeesReadOnlySection,
  TeacherNoticesSection,
  TeacherParentsSection,
  TeacherStudentsSection,
} from '../../features/teacher/TeacherPeopleSections';
import {
  ReferencePortalShell,
  type SidebarNavGroup,
} from '../../layouts/ReferencePortalShell';

const TEACHER_GROUPS: SidebarNavGroup[] = [
  {
    heading: 'WORKSPACE',
    items: [
      {
        to: '/teacher/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard className="w-4 h-4" />,
        end: true,
      },
      {
        to: '/teacher/registrations',
        label: 'Course Registrations',
        icon: <UserCheck className="w-4 h-4" />,
      },
      {
        to: '/teacher/demos',
        label: 'Demo Bookings',
        icon: <ClipboardList className="w-4 h-4" />,
      },
      {
        to: '/teacher/classes',
        label: 'Classes & Live Sessions',
        icon: <CalendarDays className="w-4 h-4" />,
      },
      {
        to: '/teacher/timings',
        label: 'Class Timings & Slots',
        icon: <CalendarClock className="w-4 h-4" />,
      },
    ],
  },
  {
    heading: 'MATERIALS & EVALUATION',
    items: [
      {
        to: '/teacher/documents',
        label: 'Teaching Documents',
        icon: <FolderOpen className="w-4 h-4" />,
      },
      {
        to: '/teacher/assignments',
        label: 'Homework & Grading',
        icon: <ClipboardList className="w-4 h-4" />,
      },
      {
        to: '/teacher/attendance',
        label: 'Attendance',
        icon: <CheckSquare className="w-4 h-4" />,
      },
    ],
  },
  {
    heading: 'STUDENTS & UPDATES',
    items: [
      {
        to: '/teacher/students',
        label: 'Students Roster',
        icon: <GraduationCap className="w-4 h-4" />,
      },
      {
        to: '/teacher/parents',
        label: 'Parents',
        icon: <ShieldCheck className="w-4 h-4" />,
      },
      {
        to: '/teacher/notices',
        label: 'Notices',
        icon: <Megaphone className="w-4 h-4" />,
      },
      {
        to: '/teacher/fees',
        label: 'Tuition (Read-Only)',
        icon: <IndianRupee className="w-4 h-4" />,
      },
      {
        to: '/teacher/profile',
        label: 'Profile & Security',
        icon: <UserCog className="w-4 h-4" />,
      },
    ],
  },
];

function pageSubtitleForTeacherPath(pathname: string): string {
  if (pathname.includes('/registrations')) return 'Course Registrations';
  if (pathname.includes('/demos')) return 'Demo Bookings';
  if (pathname.includes('/classes')) return 'Classes & Live Sessions';
  if (pathname.includes('/timings')) return 'Class Timings & Slots';
  if (pathname.includes('/documents')) return 'Teaching Documents Hub';
  if (pathname.includes('/assignments')) return 'Homework & Grading';
  if (pathname.includes('/attendance')) return 'Session Attendance';
  if (pathname.includes('/students')) return 'Assigned Students Roster';
  if (pathname.includes('/parents')) return 'Guardians & Linked Students';
  if (pathname.includes('/notices')) return 'Academy & Student Notices';
  if (pathname.includes('/fees')) return 'Tuition Status (Read-Only)';
  if (pathname.includes('/profile')) return 'Profile & Security';
  return 'Faculty Management Console';
}

export const TeacherPortalPage: React.FC = () => {
  const location = useLocation();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [sendDoc, setSendDoc] = useState<DocumentDTO | null>(null);
  const [viewDoc, setViewDoc] = useState<DocumentDTO | null>(null);

  const pageSubtitle = pageSubtitleForTeacherPath(location.pathname);

  return (
    <>
      <PageMeta
        title={`Educator Portal · ${pageSubtitle}`}
        description="D2 Learning Root Academy Educator Portal — Faculty Management Console."
      />
      <ReferencePortalShell
        variant="teacher"
        groups={TEACHER_GROUPS}
        topbarLeft={
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-secondary)]">
              ACADEMIC LEAD &amp; FACULTY
            </p>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
              {pageSubtitle}
            </h1>
          </div>
        }
        topbarRightExtra={
          <Button
            size="sm"
            variant="primary"
            className="hidden md:inline-flex"
            onClick={() => setScheduleOpen(true)}
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Schedule Class</span>
          </Button>
        }
      >
        <Routes>
          <Route index element={<Navigate to="/teacher/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <TeacherOverviewSection
                onScheduleClass={() => setScheduleOpen(true)}
                onUploadDocument={() => setUploadOpen(true)}
                onSendDocument={setSendDoc}
                onViewDocument={setViewDoc}
              />
            }
          />
          <Route
            path="registrations"
            element={<TeacherRegistrationsSection initialTab="registrations" />}
          />
          <Route path="demos" element={<TeacherRegistrationsSection initialTab="demos" />} />
          <Route
            path="classes"
            element={<TeacherClassesSection onScheduleClass={() => setScheduleOpen(true)} />}
          />
          <Route path="timings" element={<TeacherTimingsSection />} />
          <Route
            path="documents"
            element={
              <TeacherDocumentsSection
                onUploadDocument={() => setUploadOpen(true)}
                onSendDocument={setSendDoc}
                onViewDocument={setViewDoc}
              />
            }
          />
          <Route path="assignments" element={<TeacherAssignmentsSection />} />
          <Route path="attendance" element={<TeacherAttendanceSection />} />
          <Route path="students" element={<TeacherStudentsSection />} />
          <Route path="parents" element={<TeacherParentsSection />} />
          <Route path="notices" element={<TeacherNoticesSection />} />
          <Route path="fees" element={<TeacherFeesReadOnlySection />} />
          <Route path="profile" element={<ProfileSecurityPanel />} />
          <Route path="*" element={<Navigate to="/teacher/dashboard" replace />} />
        </Routes>

        <ScheduleClassModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
        <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
        <SendDocumentModal document={sendDoc} onClose={() => setSendDoc(null)} />
        <SecureDocumentModal document={viewDoc} onClose={() => setViewDoc(null)} />
      </ReferencePortalShell>
    </>
  );
};

export default TeacherPortalPage;
