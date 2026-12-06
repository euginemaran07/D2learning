import React, { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Globe, MessageCircle, Users } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseDTO } from '@shared/types/domain';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { PageMeta } from '../components/PageMeta';
import { MathCourseCard } from '../components/MathCourseCard';
import { NumberLineDivider } from '../components/MathMotifs';
import { Button } from '../components/ui/Button';

type TrainingFocus = 'All' | 'Math & Logic' | 'Phonics & Languages' | 'Handwriting & Cubes';

const FOCUS_TABS: TrainingFocus[] = [
  'All',
  'Math & Logic',
  'Phonics & Languages',
  'Handwriting & Cubes',
];

function classifyTrainingCourse(course: CourseDTO): TrainingFocus {
  const s = `${course.slug} ${course.title}`.toLowerCase();
  if (s.includes('abacus') || s.includes('vedic') || s.includes('finger')) {
    return 'Math & Logic';
  }
  if (
    s.includes('phonics') ||
    s.includes('grammar') ||
    s.includes('tamil') ||
    s.includes('hindi')
  ) {
    return 'Phonics & Languages';
  }
  return 'Handwriting & Cubes';
}

interface TeacherTrainingPageProps {
  canonicalPath?: string;
}

export const TeacherTrainingPage: React.FC<TeacherTrainingPageProps> = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const [focus, setFocus] = useState<TrainingFocus>('All');

  const { data: courses = [], isLoading } = useQuery<CourseDTO[]>({
    queryKey: ['public-courses-teacher-training'],
    queryFn: async () => {
      const res = await api.get<{ data: CourseDTO[] }>(
        '/courses?audience=professionals&limit=50'
      );
      return res.data;
    },
  });

  const filtered = useMemo(() => {
    if (focus === 'All') return courses;
    return courses.filter((course) => classifyTrainingCourse(course) === focus);
  }, [courses, focus]);

  return (
    <div className="min-h-screen bg-transparent pb-20">
      <PageMeta
        title="Teacher Training Programs (Adults) | D2 Learning Root Academy"
        description="Online and offline Teacher Training with certification in Abacus, Vedic Math, Finger Math, Jolly Phonics, Jolly Grammar, Tamil Phonics, Hindi Phonics, Rubik's Cube & Handwriting."
      />

      <section className="relative bg-gradient-to-br from-[var(--green-800)] via-[var(--green-700)] to-[var(--green-900)] text-[var(--text-on-dark)] pt-12 pb-14 border-b-4 border-[var(--accent-highlight)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs font-extrabold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Adults &amp; Educators · {ACADEMY_CONFIG.teacherTraining.delivery}</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {ACADEMY_CONFIG.teacherTraining.headline}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-on-dark-muted)] leading-relaxed">
              {ACADEMY_CONFIG.teacherTraining.subheadline} Learn teaching scripts,
              child-friendly error correction, and batch pacing in English and Tamil.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                type="button"
                onClick={() => openCounseling('Teacher Training Inquiry')}
                className="bg-white hover:bg-[var(--green-50)] text-[var(--green-900)] font-extrabold rounded-2xl px-6 py-3"
              >
                Enquire for Training Batch
              </Button>
              <a
                href={buildAcademyWhatsAppLink(
                  'Hello D2 Learning Root Academy! I would like details on your Teacher Training certification courses.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-extrabold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp {ACADEMY_CONFIG.contact.phoneDisplay}</span>
              </a>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
              >
                View Kids Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] p-6 sm:p-7 space-y-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Who Can Join</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              Built for Educators, Parents &amp; Aspiring Trainers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {ACADEMY_CONFIG.teacherTraining.whoCanJoin.map((role) => (
                <div
                  key={role}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]"
                >
                  <CheckCircle2
                    className="w-5 h-5 text-[var(--accent-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-bold text-sm text-[var(--text-primary)]">{role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[var(--surface-tint)] border-2 border-[var(--border-strong)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>Training Highlights</span>
            </div>
            <ul className="space-y-3 text-sm text-[var(--text-primary)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong>Online &amp; Offline Options:</strong> Attend live online from
                  anywhere or join offline training sessions.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong>Certificate Provided:</strong> Awarded on completing training lessons
                  and practice assessments.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong>English &amp; Tamil Support:</strong> Clear classroom explanations
                  and practical demo teaching guidance.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <strong>Fee Structure:</strong> Contact us for fees — varies by track and
                  format (group or 1-on-1).
                </span>
              </li>
            </ul>
          </div>
        </div>

        <NumberLineDivider label="Teacher training catalog" />

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                All Teacher Training Courses
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                9 certified adult skill-teaching programs — choose one focus or combine tracks.
              </p>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter training focus"
            >
              {FOCUS_TABS.map((tab) => {
                const active = focus === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFocus(tab)}
                    className={`min-h-10 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white shadow-[var(--shadow-card)]'
                        : 'bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-tint)]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((course) => (
                <MathCourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
