import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Globe,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import type {
  BatchDTO,
  CourseDTO,
  EnrollmentDTO,
  PaginatedResponse,
} from '@shared/types/domain';
import { useAuth } from '../app/AuthContext';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { formatInr } from '../lib/format';
import {
  ACADEMY_CONFIG,
  buildAcademyWhatsAppLink,
  getCourseCatalogMeta,
} from '../config/academy';
import { PageMeta } from '../components/PageMeta';
import { CourseVisualSvg } from '../components/posters/CourseVisualSvg';
import { HeroAbacusStage } from '../features/three/HeroAbacusStage';
import { RubiksCubeStage } from '../features/three/RubiksCubeStage';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/FormControls';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';

export const CourseDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedBatchId, setSelectedBatchId] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['course', slug],
    queryFn: () =>
      api.get<{ data: CourseDTO; batches: BatchDTO[] }>(
        `/courses/${encodeURIComponent(slug)}`
      ),
    enabled: Boolean(slug),
  });

  const { data: myEnrollments } = useQuery({
    queryKey: ['enrollments', 'me'],
    queryFn: () => api.get<PaginatedResponse<EnrollmentDTO>>('/enrollments?limit=50'),
    enabled: Boolean(user && user.role === 'student'),
  });

  const course = data?.data;
  const batches = data?.batches ?? [];
  const existingEnrollment = myEnrollments?.data.find((e) => e.courseId === course?.id);

  const enrollMutation = useMutation({
    mutationFn: () =>
      api.post<{ data: EnrollmentDTO }>('/enrollments', {
        courseId: course!.id,
        batchId: selectedBatchId || batches[0]?.id || null,
      }),
    onSuccess: () => {
      showToast(`Enrollment request submitted for "${course?.title}"!`);
      void queryClient.invalidateQueries({ queryKey: ['enrollments'] });
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : 'Unable to enroll', 'error');
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#172347] dark:text-white">
          Course not found
        </h1>
        <Link to="/courses">
          <Button>Back to Courses</Button>
        </Link>
      </div>
    );
  }

  const meta = getCourseCatalogMeta(course.slug);
  const feeDisplay =
    meta.feeLabel ??
    (course.priceInr > 0
      ? `${formatInr(course.priceInr, course.isFree)}${course.priceUnit ?? ''}`
      : 'Contact us for fees');

  const isTeacherCourse =
    meta.group === 'Teacher Training' || course.audience === 'professionals';
  const backLink = isTeacherCourse ? '/teacher-training' : '/courses';
  const backLabel = isTeacherCourse ? 'Back to Teacher Training' : 'Back to Kids Courses';

  const whatsappUrl = buildAcademyWhatsAppLink(
    `Hello D2 Learning Root Academy! I would like to book a demo / ask about ${course.title}.`
  );

  const posterHighlight =
    course.slug.includes('finger-math') && !isTeacherCourse
      ? ACADEMY_CONFIG.posterNotes.fingerMath
      : course.slug.includes('rubiks') && !isTeacherCourse
        ? ACADEMY_CONFIG.posterNotes.rubiksCube
        : null;

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d] pb-16">
      <PageMeta
        title={`${course.title} | ${ACADEMY_CONFIG.names.primary}`}
        description={course.description}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-10 space-y-8">
        <Link
          to={backLink}
          className="inline-flex items-center gap-2 min-h-11 sm:min-h-0 text-sm sm:text-xs font-extrabold text-[#172347] dark:text-emerald-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold ${meta.accentBgClass} ${meta.accentTextClass}`}
                >
                  {meta.group}
                </span>
                <Badge tone="navy">{meta.ageRange}</Badge>
                <Badge tone="teal">{meta.modeLabel}</Badge>
                <Badge tone="amber">{meta.formatLabel}</Badge>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#172347] dark:text-white leading-tight">
                {course.title}
              </h1>

              <p className="text-base text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                {course.description}
              </p>
            </div>

            {/* Interactive Stage / Course Poster Visual */}
            <div className="rounded-3xl bg-white dark:bg-[#071e15] border-2 border-slate-200 dark:border-emerald-900 p-4 sm:p-5 space-y-4 shadow-xs">
              {meta.sampleVisual === 'abacus' ? (
                <HeroAbacusStage
                  compact
                  title={`${course.title} — Interactive Practice Frame`}
                />
              ) : meta.sampleVisual === 'rubiks' ? (
                <RubiksCubeStage />
              ) : (
                <CourseVisualSvg
                  kind={meta.sampleVisual}
                  accentHex={meta.accentHex}
                  className="rounded-2xl max-h-72 mx-auto"
                />
              )}

              <div className="rounded-2xl bg-[#FFF9E6] dark:bg-[#0a2318] border border-[#F8B91E]/60 p-4 flex items-start gap-3">
                <Sparkles
                  className="w-5 h-5 text-[#F26A21] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A6B00] dark:text-amber-300">
                    Try / Sample Activity: {meta.sampleTitle}
                  </p>
                  <p className="text-sm text-[#172347] dark:text-emerald-100 leading-relaxed">
                    {meta.sampleSummary}
                  </p>
                </div>
              </div>
            </div>

            {posterHighlight && (
              <div className="rounded-3xl bg-[#172347] text-white p-6 space-y-2 border-2 border-[#F8B91E]">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F8B91E]">
                  From Our Academy Poster
                </span>
                <h2 className="font-display text-xl font-bold">{posterHighlight.title}</h2>
                <p className="text-sm text-slate-200">{posterHighlight.details}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white dark:bg-[#071e15] border-2 border-slate-200 dark:border-emerald-900 p-6 space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                  What Learners Cover
                </h2>
                <ul className="space-y-2.5 text-sm text-[#172347] dark:text-emerald-100">
                  {course.syllabus.map((mod) => (
                    <li key={mod} className="flex items-start gap-2.5">
                      <BookOpen
                        className="w-4 h-4 text-[#3AA6F0] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl bg-[#EFF9EC] dark:bg-[#071e15] border-2 border-[#5A9E3B]/40 dark:border-emerald-900 p-6 space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#2E7D32] dark:text-emerald-300">
                  Key Outcomes
                </h2>
                <ul className="space-y-2.5 text-sm text-[#172347] dark:text-emerald-100">
                  {course.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-[#5A9E3B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
              <h2 className="font-display text-xl font-extrabold text-[#172347] dark:text-white">
                Common Questions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {ACADEMY_CONFIG.faqs.slice(0, 4).map((faq) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#082419] border border-slate-200 dark:border-emerald-900 space-y-1.5"
                  >
                    <p className="font-bold text-[#172347] dark:text-white">{faq.question}</p>
                    <p className="text-xs text-slate-600 dark:text-emerald-200/80 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Inquiry & Enrollment Card */}
          <aside className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#071e15] border-2 border-[#172347]/15 dark:border-emerald-900 p-6 shadow-md space-y-5 lg:sticky lg:top-24">
            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                Course Fee
              </span>
              <div className="text-2xl font-extrabold text-[#172347] dark:text-amber-300">
                {feeDisplay}
              </div>
              <p className="text-xs text-slate-500 dark:text-emerald-200/75">
                {meta.ageRange} · {meta.formatLabel}
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-emerald-100/85 border-y border-slate-100 dark:border-emerald-900 py-4">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#F26A21] shrink-0" aria-hidden="true" />
                <span>
                  {course.durationLabel} · {course.lessonsLabel}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#3AA6F0] shrink-0" aria-hidden="true" />
                <span>Instruction in English &amp; Tamil ({meta.modeLabel})</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#5A9E3B] shrink-0" aria-hidden="true" />
                <span>Certificate provided on completion</span>
              </div>
            </div>

            {batches.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="course-batch-select"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-300"
                >
                  Available Batch
                </label>
                <Select
                  id="course-batch-select"
                  value={selectedBatchId || batches[0]?.id || ''}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.scheduleLabel})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-11 px-4 py-3 rounded-2xl bg-[#2E7D32] hover:bg-[#236327] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Ask on WhatsApp ({ACADEMY_CONFIG.contact.phoneDisplay})</span>
            </a>

            <Button
              type="button"
              onClick={() => openCounseling(course.title)}
              className="w-full bg-[#F26A21] hover:bg-[#d85813] text-white font-extrabold rounded-2xl"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Book a Free Demo</span>
            </Button>

            {existingEnrollment ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 space-y-2">
                <p className="text-xs font-bold text-[#063a23] dark:text-emerald-200 flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  Enrollment status: {existingEnrollment.status.toUpperCase()}
                </p>
                <Link to="/student/dashboard" className="block">
                  <Button size="sm" className="w-full">
                    Open Student Portal
                  </Button>
                </Link>
              </div>
            ) : user?.role === 'student' ? (
              <Button
                variant="outline"
                loading={enrollMutation.isPending}
                onClick={() => enrollMutation.mutate()}
                className="w-full"
              >
                Enroll via Student Account
              </Button>
            ) : user ? (
              <p className="text-xs text-slate-500 dark:text-emerald-200/75 text-center">
                Signed in as <strong>{user.role}</strong>. Manage enrollments from your portal.
              </p>
            ) : (
              <Button
                variant="outline"
                onClick={() =>
                  navigate(`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`)
                }
                className="w-full"
              >
                Student Portal Sign In
              </Button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};
