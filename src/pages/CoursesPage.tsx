import React, { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap, MessageCircle, Search, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseDTO } from '@shared/types/domain';
import {
  ACADEMY_CONFIG,
  buildAcademyWhatsAppLink,
  getCourseCatalogMeta,
  type CourseGroup,
} from '../config/academy';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { PageMeta } from '../components/PageMeta';
import { MathCourseCard } from '../components/MathCourseCard';
import { MathPlayground } from '../components/MathPlayground';
import { ChalkEquation, NumberLineDivider } from '../components/MathMotifs';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

type GroupFilter = 'All' | Exclude<CourseGroup, 'Teacher Training'>;
type AgeFilter = 'All Ages' | '6–10' | '8–14' | '10–14';
type ModeFilter = 'All' | 'online' | 'offline';

const GROUP_FILTERS: GroupFilter[] = ['All', 'Math', 'Language', 'Brain Games'];
const AGE_FILTERS: AgeFilter[] = ['All Ages', '6–10', '8–14', '10–14'];
const MODE_FILTERS: { id: ModeFilter; label: string }[] = [
  { id: 'All', label: 'All Modes' },
  { id: 'online', label: 'Online' },
  { id: 'offline', label: 'Offline' },
];

function matchesAgeFilter(ageRange: string, filter: AgeFilter): boolean {
  if (filter === 'All Ages') return true;
  const text = ageRange.toLowerCase();
  if (filter === '6–10') {
    return (
      text.includes('6') ||
      text.includes('7–10') ||
      text.includes('5–12') ||
      text.includes('6–15')
    );
  }
  if (filter === '8–14') {
    return text.includes('8–14') || text.includes('6–15') || text.includes('10–14');
  }
  return text.includes('10–14') || text.includes('6–15') || text.includes('10');
}

interface CoursesPageProps {
  canonicalPath?: string;
}

export const CoursesPage: React.FC<CoursesPageProps> = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('All');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('All Ages');
  const [modeFilter, setModeFilter] = useState<ModeFilter>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: courses = [], isLoading } = useQuery<CourseDTO[]>({
    queryKey: ['public-courses-kids'],
    queryFn: async () => {
      const res = await api.get<{ data: CourseDTO[] }>('/courses?audience=students&limit=50');
      return res.data;
    },
  });

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return courses.filter((course) => {
      const meta = getCourseCatalogMeta(course.slug);
      if (groupFilter !== 'All' && meta.group !== groupFilter) return false;
      if (!matchesAgeFilter(meta.ageRange, ageFilter)) return false;
      if (modeFilter !== 'All' && meta.mode !== 'both' && meta.mode !== modeFilter)
        return false;
      if (q) {
        const hay =
          `${course.title} ${course.description} ${course.category} ${course.syllabus.join(' ')} ${course.outcomes.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, groupFilter, ageFilter, modeFilter, searchTerm]);

  const resetFilters = () => {
    setGroupFilter('All');
    setAgeFilter('All Ages');
    setModeFilter('All');
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d] pb-20">
      <PageMeta
        title="Kids Courses — Abacus, Vedic Maths, Rubik's Cube & Phonics | D2 Learning Root Academy"
        description="Explore D2 Learning Root Academy skill courses for ages 6–15: Abacus, Vedic Maths, Finger Math, US Curriculum Math, Rubik's Cube, Jolly Phonics, Grammar, Tamil, Hindi & Handwriting."
      />

      <section className="relative math-grid-bg border-b border-amber-200/70 dark:border-emerald-900 pt-10 pb-12 sm:pt-14 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF9E6] dark:bg-emerald-950 border border-[#F8B91E] text-xs font-extrabold uppercase tracking-wider text-[#9A6B00] dark:text-amber-300">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kids Skill Programs · Ages 6–15 · Online &amp; Offline</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#172347] dark:text-white leading-tight">
                {ACADEMY_CONFIG.posterMottos[2]}
              </h1>
              <p className="text-base sm:text-lg text-slate-700 dark:text-emerald-100/85 max-w-2xl leading-relaxed">
                Structured math, brain games, and phonics classes taught in{' '}
                <strong>English and Tamil</strong> in small groups or one-on-one coaching —
                designed for learners ages 6–15 in India and abroad.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="button"
                  onClick={() => openCounseling('Kids Math & Phonics Demo')}
                  className="bg-[#F26A21] hover:bg-[#d85813] text-white font-extrabold rounded-2xl px-6 py-3"
                >
                  Book a Free Demo
                </Button>
                <a
                  href={buildAcademyWhatsAppLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-2xl bg-[#2E7D32] hover:bg-[#236327] text-white text-sm font-extrabold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp {ACADEMY_CONFIG.contact.phoneDisplay}</span>
                </a>
                <Link
                  to="/teacher-training"
                  className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-2xl border-2 border-[#172347]/20 dark:border-emerald-700 bg-white dark:bg-[#071e15] text-[#172347] dark:text-emerald-100 text-sm font-bold hover:border-[#172347] transition-colors"
                >
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                  <span>Adult Teacher Training</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <ChalkEquation
                equation="2 + 2 = 4 · 9 × 8 = 72"
                caption="Abacus, Finger Math & Vedic Speed"
              />
              <div className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 text-xs text-slate-600 dark:text-emerald-100/80 space-y-1.5 shadow-xs">
                <p className="font-extrabold text-[#172347] dark:text-amber-300 uppercase tracking-wider">
                  From Our Workshop Posters
                </p>
                <p>
                  <strong>Finger Math (Online):</strong> 2 classes/week · ₹500/month
                </p>
                <p>
                  <strong>Rubik&apos;s Cube (Offline):</strong> Ages 8–14 · 2 cubes provided ·
                  11:00 AM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-6">
        <div className="rounded-3xl bg-white dark:bg-[#071e15] border-2 border-slate-200/90 dark:border-emerald-900 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Course group"
            >
              {GROUP_FILTERS.map((group) => {
                const active = groupFilter === group;
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGroupFilter(group)}
                    className={`min-h-10 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[#172347] text-white dark:bg-amber-400 dark:text-[#172347]'
                        : 'bg-slate-100 dark:bg-emerald-950/70 text-[#172347] dark:text-emerald-100 hover:bg-amber-100/70'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Abacus, Phonics, Rubik's..."
                aria-label="Search kids courses"
                className="w-full min-h-10 pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-emerald-800 bg-[#FFFDF7] dark:bg-[#04140d] text-sm text-[#172347] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F8B91E]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-emerald-900">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Age group"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mr-1">
                Age:
              </span>
              {AGE_FILTERS.map((age) => {
                const active = ageFilter === age;
                return (
                  <button
                    key={age}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAgeFilter(age)}
                    className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#F8B91E] text-[#172347] border-[#F8B91E]'
                        : 'bg-white dark:bg-[#082419] text-slate-700 dark:text-emerald-100 border-slate-200 dark:border-emerald-800 hover:border-[#F8B91E]'
                    }`}
                  >
                    {age}
                  </button>
                );
              })}
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Class mode"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mr-1">
                Mode:
              </span>
              {MODE_FILTERS.map((mode) => {
                const active = modeFilter === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setModeFilter(mode.id)}
                    className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#3AA6F0] text-white border-[#3AA6F0]'
                        : 'bg-white dark:bg-[#082419] text-slate-700 dark:text-emerald-100 border-slate-200 dark:border-emerald-800 hover:border-[#3AA6F0]'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-emerald-200/80 px-1">
          <span>
            Showing {filtered.length} {filtered.length === 1 ? 'program' : 'programs'}
          </span>
          {(groupFilter !== 'All' ||
            ageFilter !== 'All Ages' ||
            modeFilter !== 'All' ||
            searchTerm) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#F26A21] dark:text-amber-300 hover:underline font-extrabold"
            >
              Reset Filters
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-96 rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No courses match these filters"
            description="Try clearing the age, group, or mode filter — or ask us directly on WhatsApp for custom 1-on-1 timing."
            action={
              <Button type="button" onClick={resetFilters}>
                Show All Kids Courses
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <MathCourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <NumberLineDivider label="Interactive math playground" />

      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-8">
        <MathPlayground />
      </section>
    </div>
  );
};
