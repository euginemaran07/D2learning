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
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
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
    <div className="min-h-screen bg-transparent pb-16">
      <PageMeta
        title={`${course.title} | ${ACADEMY_CONFIG.names.primary}`}
        description={course.description}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-10 space-y-8">
        <Link
          to={backLink}
          className="inline-flex items-center gap-2 min-h-11 sm:min-h-0 text-sm sm:text-xs font-extrabold text-[var(--text-primary)] hover:underline"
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

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight">
                {course.title}
              </h1>

              <p className="text-base text-[var(--text-body)] leading-relaxed">
                {course.description}
              </p>
            </div>

            {/* Course Poster Visual */}
            <div className="rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] p-4 sm:p-5 space-y-4 shadow-[var(--shadow-card)]">
              <CourseVisualSvg
                kind={meta.sampleVisual}
                accentHex={meta.accentHex}
                className="rounded-2xl max-h-72 mx-auto"
              />

              <div className="rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] p-4 flex items-start gap-3">
                <Sparkles
                  className="w-5 h-5 text-[var(--accent-secondary)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
                    Try / Sample Activity: {meta.sampleTitle}
                  </p>
                  <p className="text-sm text-[var(--text-body)] leading-relaxed">
                    {meta.sampleSummary}
                  </p>
                </div>
              </div>
            </div>

            {posterHighlight && (
              <div className="rounded-3xl bg-[var(--surface-dark)] text-[var(--text-on-dark)] p-6 space-y-2 border-2 border-[var(--accent-highlight)]">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-on-dark-muted)]">
                  From Our Academy Poster
                </span>
                <h2 className="font-display text-xl font-bold">{posterHighlight.title}</h2>
                <p className="text-sm text-[var(--text-on-dark-muted)]">
                  {posterHighlight.details}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] p-6 space-y-3 shadow-[var(--shadow-card)]">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  What Learners Cover
                </h2>
                <ul className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  {course.syllabus.map((mod) => (
                    <li key={mod} className="flex items-start gap-2.5">
                      <BookOpen
                        className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl bg-[var(--surface-tint)] border-2 border-[var(--border-default)] p-6 space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
                  Key Outcomes
                </h2>
                <ul className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  {course.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 space-y-4 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                Common Questions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {ACADEMY_CONFIG.faqs.slice(0, 4).map((faq) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <p className="font-bold text-[var(--text-primary)]">{faq.question}</p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Inquiry & Enrollment Card */}
          <aside className="lg:col-span-4 rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-default)] p-6 shadow-[var(--shadow-elevated)] space-y-5 lg:sticky lg:top-24">
            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Course Fee
              </span>
              <div className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                {feeDisplay}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {meta.ageRange} · {meta.formatLabel}
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-[var(--text-body)] border-y border-[var(--border-subtle)] py-4">
              <div className="flex items-center gap-2.5">
                <Clock
                  className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {course.durationLabel} · {course.lessonsLabel}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe
                  className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                  aria-hidden="true"
                />
                <span>Instruction in English &amp; Tamil ({meta.modeLabel})</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award
                  className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                  aria-hidden="true"
                />
                <span>Certificate provided on completion</span>
              </div>
            </div>

            {batches.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="course-batch-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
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
              className="w-full min-h-11 px-4 py-3 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Ask on WhatsApp ({ACADEMY_CONFIG.contact.phoneDisplay})</span>
            </a>

            <Button
              type="button"
              variant="secondary"
              onClick={() => openCounseling(course.title)}
              className="w-full font-extrabold rounded-2xl"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Book a Free Demo</span>
            </Button>

            {existingEnrollment ? (
              <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] space-y-2">
                <p className="text-xs font-bold text-[var(--accent-primary)] flex items-center gap-1.5">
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
              <p className="text-xs text-[var(--text-muted)] text-center">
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
