import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './app/AuthContext';
import { ThemeProvider } from './app/ThemeContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { CardGridSkeleton } from './components/ui/Skeleton';
import { ToastProvider } from './components/ui/Toast';
import { ProtectedRoute } from './features/auth/RouteGuards';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';

// Lazy-loaded public & auth routes
const NotesPage = lazy(() =>
  import('./pages/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const AudienceCoursesPage = lazy(() =>
  import('./pages/AudienceCoursesPage').then((m) => ({ default: m.AudienceCoursesPage }))
);
const CoursesPage = lazy(() =>
  import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage }))
);
const TeacherTrainingPage = lazy(() =>
  import('./pages/TeacherTrainingPage').then((m) => ({ default: m.TeacherTrainingPage }))
);
const CourseDetailPage = lazy(() =>
  import('./pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage }))
);
const ProgramsPage = lazy(() =>
  import('./pages/ProgramsPage').then((m) => ({ default: m.ProgramsPage }))
);
const ResourcesPage = lazy(() =>
  import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Portal chunks (never downloaded by anonymous visitors)
const AdminPortalPage = lazy(() => import('./pages/portals/AdminPortalPage'));
const TeacherPortalPage = lazy(() => import('./pages/portals/TeacherPortalPage'));
const StudentPortalPage = lazy(() => import('./pages/portals/StudentPortalPage'));
const ParentPortalPage = lazy(() => import('./pages/portals/ParentPortalPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const PageLoadingFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <CardGridSkeleton count={6} />
  </div>
);

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <BrowserRouter>
                {/* Global subtle logo watermark across all pages */}
                <div
                  className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
                  aria-hidden="true"
                >
                  <img
                    src="/media/d2_logo_icon-256.webp"
                    alt=""
                    width={256}
                    height={256}
                    className="w-60 sm:w-80 lg:w-[26rem] h-auto object-contain opacity-[0.06] dark:opacity-[0.05]"
                  />
                </div>
                <div className="relative z-10 min-h-screen flex flex-col">
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Routes>
                      <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/notes" element={<NotesPage />} />
                        <Route
                          path="/courses/students"
                          element={<AudienceCoursesPage audience="students" />}
                        />
                        <Route
                          path="/courses/professionals"
                          element={<AudienceCoursesPage audience="professionals" />}
                        />
                        <Route path="/courses" element={<CoursesPage />} />
                        <Route
                          path="/courses/kids"
                          element={<CoursesPage canonicalPath="/courses/kids" />}
                        />
                        <Route path="/teacher-training" element={<TeacherTrainingPage />} />
                        <Route path="/courses/:slug" element={<CourseDetailPage />} />
                        <Route path="/programs" element={<ProgramsPage />} />
                        <Route path="/resources" element={<ResourcesPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>

                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute allowedRoles={['admin']}>
                            <Navigate to="/admin/dashboard" replace />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/*"
                        element={
                          <ProtectedRoute allowedRoles={['admin']}>
                            <AdminPortalPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/teacher"
                        element={
                          <ProtectedRoute allowedRoles={['teacher']}>
                            <Navigate to="/teacher/dashboard" replace />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/teacher/*"
                        element={
                          <ProtectedRoute allowedRoles={['teacher']}>
                            <TeacherPortalPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/student"
                        element={
                          <ProtectedRoute allowedRoles={['student']}>
                            <Navigate to="/student/dashboard" replace />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/student/*"
                        element={
                          <ProtectedRoute allowedRoles={['student']}>
                            <StudentPortalPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/parent"
                        element={
                          <ProtectedRoute allowedRoles={['parent']}>
                            <Navigate to="/parent/dashboard" replace />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/parent/*"
                        element={
                          <ProtectedRoute allowedRoles={['parent']}>
                            <ParentPortalPage />
                          </ProtectedRoute>
                        }
                      />
                    </Routes>
                  </Suspense>
                </div>
              </BrowserRouter>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
