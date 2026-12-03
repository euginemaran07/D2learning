import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Calendar, Check, Clock, Star } from 'lucide-react';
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
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { Avatar } from '../components/ui/Avatar';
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
        <h1 className="font-display text-2xl font-bold">Course not found</h1>
        <Link to="/courses">
          <Button>Back to Courses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      <PageMeta title={course.title} description={course.description} />

      <Link
        to="/courses"
        className="inline-flex items-center gap-2 min-h-11 sm:min-h-0 text-sm sm:text-xs font-bold text-[#063a23] dark:text-emerald-300 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Course Catalog</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-emerald-900 shadow-lg aspect-[16/9]">
            <ResilientImage
              src={course.imageUrl}
              alt={course.title}
              priority
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald">{course.category}</Badge>
              <Badge tone="orange">{course.level}</Badge>
              {course.isNew && <Badge tone="amber">New Cohort</Badge>}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              {course.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-emerald-100/85 leading-relaxed">
              {course.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                Curriculum Modules
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-emerald-100">
                {course.syllabus.map((mod) => (
                  <li key={mod} className="flex items-start gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#063a23] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-emerald-50/70 dark:bg-[#071e15] border border-emerald-200 dark:border-emerald-900 p-6 space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#063a23] dark:text-emerald-300">
                Learning Outcomes
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-emerald-100">
                {course.outcomes.map((out) => (
                  <li key={out} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#063a23] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Enrollment Card */}
        <aside className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-md space-y-5 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between">
            <div className="tabular-nums">
              {course.originalPriceInr && (
                <span className="text-xs text-slate-600 dark:text-emerald-200/70 line-through block">
                  {formatInr(course.originalPriceInr)}
                </span>
              )}
              <span className="text-3xl font-extrabold text-[#063a23] dark:text-emerald-300">
                {formatInr(course.priceInr, course.isFree)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {course.rating} ({course.reviewCount})
            </span>
          </div>

          <div className="space-y-2.5 text-sm sm:text-xs text-slate-600 dark:text-emerald-100/80 border-y border-slate-100 dark:border-emerald-900 py-4">
            <div className="flex items-center gap-3">
              <Avatar initials={course.instructorInitials} size="sm" />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  {course.instructorName}
                </p>
                <p>{course.instructorRole}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Clock className="w-4 h-4 text-[#063a23] dark:text-emerald-400" />
              <span>
                {course.durationLabel} · {course.lessonsLabel}
              </span>
            </div>
          </div>

          {batches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="course-batch-select"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-300"
              >
                Available Cohort Batch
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
              variant="accent"
              loading={enrollMutation.isPending}
              onClick={() => enrollMutation.mutate()}
              className="w-full"
            >
              Enroll in Cohort
            </Button>
          ) : user ? (
            <p className="text-xs text-slate-500 dark:text-emerald-200/75 text-center">
              Signed in as <strong>{user.role}</strong>. Use the admin portal to manage
              enrollments.
            </p>
          ) : (
            <Button
              variant="accent"
              onClick={() =>
                navigate(`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`)
              }
              className="w-full"
            >
              Sign In to Enroll
            </Button>
          )}

          <Button
            variant="outline"
            onClick={() => openCounseling(course.title)}
            className="w-full"
          >
            <Calendar className="w-4 h-4" />
            <span>Talk to an Advisor</span>
          </Button>
        </aside>
      </div>
    </div>
  );
};
