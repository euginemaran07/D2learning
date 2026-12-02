import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Footer } from './components/Footer';
import {
  CampusMapModal,
  CounselingModal,
  CourseModal,
  IntroModal,
  LoginModal,
  MentorModal,
  ProgramModal,
  ResourceModal,
  ResourceRequestModal,
  SearchModal,
  triggerTextDownload,
} from './components/Modals';
import { Navbar } from './components/Navbar';
import { COURSES_DATA } from './data/academyData';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CoursesPage } from './pages/CoursesPage';
import { HomePage } from './pages/HomePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import {
  CourseCategory,
  CourseItem,
  LearnerUser,
  MentorProfile,
  PageRoute,
  ProgramTrack,
  ResourceItem,
} from './types';

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace('#/', '').replace('#', '').toLowerCase();
  if (
    hash === 'courses' ||
    hash === 'programs' ||
    hash === 'resources' ||
    hash === 'about' ||
    hash === 'contact'
  ) {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => parseHashRoute());
  const [courseCategoryFilter, setCourseCategoryFilter] =
    useState<CourseCategory | null>(null);

  // Interactive Modal States
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [counselingOpen, setCounselingOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [resourceRequestOpen, setResourceRequestOpen] = useState(false);
  const [campusMapOpen, setCampusMapOpen] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<ProgramTrack | null>(null);
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);

  // User Session & Enrollment State
  const [user, setUser] = useState<LearnerUser | null>(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const navigate = (page: PageRoute, category?: CourseCategory) => {
    setCourseCategoryFilter(category ?? null);
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '#/' : `#/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadResource = (res: ResourceItem) => {
    const body = [
      'D2 LEARNING ROOT ACADEMY - OPEN STUDY RESOURCE',
      `Title: ${res.title}`,
      `Domain: ${res.domain} | Format: ${res.formatLabel}`,
      `Updated: ${res.updatedLabel}`,
      '',
      'Summary:',
      res.summary,
      '',
      ...res.previewSections.flatMap((s) => [s.heading, s.content, '']),
      res.codeSnippet ? `Code Reference:\n${res.codeSnippet}` : '',
    ].join('\n');

    triggerTextDownload(`${res.id}.txt`, body);
    setToastMessage(`Downloaded "${res.title}"`);
  };

  const handleEnrollSuccess = (courseId: string, courseTitle: string) => {
    setEnrolledCourseIds((prev) =>
      prev.includes(courseId) ? prev : [...prev, courseId]
    );
    setToastMessage(`Seat confirmed for "${courseTitle}".`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafdfb] text-slate-800">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => navigate(page)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
        onOpenEnroll={() => setSelectedCourse(COURSES_DATA[0])}
        user={user}
      />

      <div className="flex-1 flex flex-col">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onOpenIntro={() => setIntroOpen(true)}
            onSelectCourse={(course) => setSelectedCourse(course)}
            onScheduleCall={() => setCounselingOpen(true)}
          />
        )}

        {currentPage === 'courses' && (
          <CoursesPage
            initialCategory={courseCategoryFilter}
            onNavigate={(page) => navigate(page)}
            onSelectCourse={(course) => setSelectedCourse(course)}
            onBookCounseling={() => setCounselingOpen(true)}
            onShowToast={(msg) => setToastMessage(msg)}
          />
        )}

        {currentPage === 'programs' && (
          <ProgramsPage
            onNavigate={navigate}
            onSelectProgram={(program) => setSelectedProgram(program)}
            onScheduleCall={() => setCounselingOpen(true)}
            onShowToast={(msg) => setToastMessage(msg)}
          />
        )}

        {currentPage === 'resources' && (
          <ResourcesPage
            onNavigate={(page) => navigate(page)}
            onSelectResource={(res) => setSelectedResource(res)}
            onDownloadResource={handleDownloadResource}
            onOpenRequestModal={() => setResourceRequestOpen(true)}
            onScheduleCall={() => setCounselingOpen(true)}
            onShowToast={(msg) => setToastMessage(msg)}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onNavigate={(page) => navigate(page)}
            onSelectMentor={(mentor) => setSelectedMentor(mentor)}
            onScheduleCall={() => setCounselingOpen(true)}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onNavigate={(page) => navigate(page)}
            onScheduleCall={() => setCounselingOpen(true)}
            onOpenDirections={() => setCampusMapOpen(true)}
            onShowToast={(msg) => setToastMessage(msg)}
          />
        )}
      </div>

      <Footer
        onNavigate={navigate}
        onShowToast={(msg) => setToastMessage(msg)}
      />

      {/* Interactive Modals */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectCourse={(course) => setSelectedCourse(course)}
        onSelectProgram={(program) => setSelectedProgram(program)}
        onSelectResource={(res) => setSelectedResource(res)}
        onNavigate={(page) => navigate(page)}
      />

      <CourseModal
        course={selectedCourse}
        enrolledIds={enrolledCourseIds}
        onClose={() => setSelectedCourse(null)}
        onEnrollSuccess={handleEnrollSuccess}
      />

      <ProgramModal
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
        onExploreCourses={(category) => navigate('courses', category)}
        onBookCounseling={() => setCounselingOpen(true)}
      />

      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onDownload={handleDownloadResource}
      />

      <CounselingModal
        open={counselingOpen}
        onClose={() => setCounselingOpen(false)}
        onConfirmBooking={(details) => setToastMessage(details)}
      />

      <LoginModal
        open={loginOpen}
        user={user}
        enrolledIds={enrolledCourseIds}
        onClose={() => setLoginOpen(false)}
        onLogin={(loggedInUser) => {
          setUser(loggedInUser);
          setToastMessage(`Welcome back, ${loggedInUser.name}!`);
        }}
        onLogout={() => {
          setUser(null);
          setToastMessage('Signed out of Learner Portal.');
        }}
        onNavigate={(page) => navigate(page)}
      />

      <IntroModal
        open={introOpen}
        onClose={() => setIntroOpen(false)}
        onExploreCourses={() => navigate('courses')}
      />

      <MentorModal
        mentor={selectedMentor}
        onClose={() => setSelectedMentor(null)}
        onBookCall={() => setCounselingOpen(true)}
      />

      <ResourceRequestModal
        open={resourceRequestOpen}
        onClose={() => setResourceRequestOpen(false)}
        onSubmitted={(topic) =>
          setToastMessage(`Resource request for "${topic}" sent to curriculum faculty.`)
        }
      />

      <CampusMapModal
        open={campusMapOpen}
        onClose={() => setCampusMapOpen(false)}
      />

      {/* Non-blocking Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 sm:max-w-sm bg-[#063a23] text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-700 flex items-center gap-3 text-xs font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="flex-1 leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-emerald-200 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
