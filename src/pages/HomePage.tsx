import React from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Check,
  Cpu,
  GraduationCap,
  Play,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import type { CourseDTO, PaginatedResponse } from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { formatInr } from '../lib/format';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { CardGridSkeleton } from '../components/ui/Skeleton';

const PROGRAM_CARDS = [
  {
    id: 'prog-dev',
    category: 'Programming & Dev',
    title: 'Programming & Development',
    description: 'Build real-world software, TypeScript APIs, and production cloud systems.',
    cardBg: 'bg-[#f0faf5] dark:bg-[#082419] border-emerald-100 dark:border-emerald-900',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    btnBg: 'bg-[#063a23] dark:bg-emerald-600',
    iconType: 'code' as const,
  },
  {
    id: 'prog-ai',
    category: 'Data Science & AI',
    title: 'Data Science & AI',
    description: 'Learn neural networks, analytical SQL, and applied LLM engineering.',
    cardBg: 'bg-[#fff7ee] dark:bg-[#1e150c] border-amber-100 dark:border-amber-900/50',
    iconColor: 'text-amber-600 dark:text-amber-300',
    btnBg: 'bg-[#ea580c]',
    iconType: 'chart' as const,
  },
  {
    id: 'prog-iot',
    category: 'Electronics & IoT',
    title: 'Electronics & IoT',
    description: 'Explore microcontrollers, FreeRTOS firmware, PCB layout, and telemetry.',
    cardBg: 'bg-[#f0f9f9] dark:bg-[#082022] border-cyan-100 dark:border-teal-900/60',
    iconColor: 'text-teal-700 dark:text-teal-300',
    btnBg: 'bg-teal-700',
    iconType: 'chip' as const,
  },
  {
    id: 'prog-stem',
    category: 'Academic Foundation',
    title: 'Academic Foundation',
    description: 'Strengthen core calculus, linear algebra, and mechanics intuition.',
    cardBg: 'bg-[#f2faf3] dark:bg-[#082419] border-emerald-100 dark:border-emerald-900',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    btnBg: 'bg-[#063a23] dark:bg-emerald-600',
    iconType: 'cap' as const,
  },
  {
    id: 'prog-career',
    category: 'Skill & Career Dev',
    title: 'Skill & Career Development',
    description: 'Sharpen system design interviews, communication, and placement readiness.',
    cardBg: 'bg-[#fef8f0] dark:bg-[#1e150c] border-amber-100 dark:border-amber-900/50',
    iconColor: 'text-orange-600 dark:text-orange-300',
    btnBg: 'bg-[#ea580c]',
    iconType: 'career' as const,
  },
];

export const HomePage: React.FC = () => {
  const { openCounseling, openIntro, settings } = useOutletContext<PublicOutletContext>();
  const navigate = useNavigate();

  const { data: coursesRes, isLoading } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=3&sort=popular'),
  });

  const featuredCourses = coursesRes?.data ?? [];
  const highlights = settings?.highlights ?? [
    { label: 'Active Learners', value: '5,000+' },
    { label: 'Expert Mentors', value: '50+' },
    { label: 'Structured Courses', value: '100+' },
    { label: 'Learner Satisfaction', value: '95%' },
  ];

  const renderProgramIcon = (
    iconType: 'code' | 'chart' | 'chip' | 'cap' | 'career',
    iconColor: string
  ) => {
    switch (iconType) {
      case 'code':
        return <span className={`font-mono font-bold text-base ${iconColor}`}>&lt;/&gt;</span>;
      case 'chart':
        return <BarChart3 className={`w-5 h-5 ${iconColor}`} />;
      case 'chip':
        return <Cpu className={`w-5 h-5 ${iconColor}`} />;
      case 'cap':
        return <GraduationCap className={`w-5 h-5 ${iconColor}`} />;
      case 'career':
        return <UserCheck className={`w-5 h-5 ${iconColor}`} />;
    }
  };

  return (
    <div className="relative overflow-x-clip">
      <PageMeta
        title="D2 Learning — Root Academy | Learn, Practice, Grow"
        description="Build strong technical roots with D2 Learning Root Academy through structured courses, mentor-led programs, and hands-on engineering labs."
      />

      {/* Hero Section */}
      <section className="relative pt-8 pb-12 sm:pt-12">
        <div
          className="absolute -left-14 top-12 pointer-events-none opacity-40 select-none hidden md:block"
          aria-hidden="true"
        >
          <div className="w-24 h-40 bg-emerald-400/25 leaf-shape rotate-45" />
          <div className="w-16 h-28 bg-emerald-300/35 leaf-shape -rotate-12 -mt-10 ml-8" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950 text-[#0c462e] dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold mb-5">
                <GraduationCap
                  className="w-4 h-4 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>Next-Gen Root Academy</span>
              </div>

              <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-5xl lg:text-[56px] leading-[1.1] font-bold text-slate-900 dark:text-white tracking-tight mb-5">
                Learn <span className="text-[#063a23] dark:text-emerald-400">·</span> Practice{' '}
                <span className="text-[#063a23] dark:text-emerald-400">·</span>{' '}
                <span className="text-[#c2410c] dark:text-orange-400">Grow</span>
                <br />
                with D2 Learning
              </h1>

              <p className="text-slate-600 dark:text-emerald-100/80 text-sm sm:text-base leading-relaxed max-w-xl mb-7">
                Build strong conceptual roots, gain practical engineering skills, and prepare
                for a future-ready career with mentor-led cohorts and real-world labs.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-7">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center gap-2 min-h-12 bg-[#063a23] hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold shadow-md transition-colors"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={openIntro}
                  className="inline-flex items-center justify-center gap-2.5 min-h-12 border border-slate-300 dark:border-emerald-800 text-slate-800 dark:text-emerald-100 px-5 py-3 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-emerald-950 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-slate-900 dark:bg-emerald-400 flex items-center justify-center text-white dark:text-slate-950">
                    <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                  </span>
                  <span>Watch Intro</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-emerald-200">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#ea580c] stroke-[3]" aria-hidden="true" />
                  Expert Mentors
                </span>
                <span
                  className="text-slate-300 dark:text-emerald-800 hidden sm:inline"
                  aria-hidden="true"
                >
                  |
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#ea580c] stroke-[3]" aria-hidden="true" />
                  Hands-on Labs
                </span>
                <span
                  className="text-slate-300 dark:text-emerald-800 hidden sm:inline"
                  aria-hidden="true"
                >
                  |
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#ea580c] stroke-[3]" aria-hidden="true" />
                  Real Capstones
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative overflow-hidden rounded-3xl lg:rounded-l-[140px] lg:rounded-r-2xl border-4 lg:border-l-[6px] border-amber-400/90 shadow-2xl bg-white dark:bg-[#071e15] aspect-[16/9]">
                <ResilientImage
                  src="/media/hero_academy_workspace"
                  alt="D2 Learning Root Academy Engineering Desk Workspace"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Key Stats Ribbon */}
          <div className="mt-10 sm:mt-12 bg-[#063a23] text-white rounded-2xl lg:rounded-full py-5 px-5 sm:px-8 lg:px-10 shadow-xl border border-emerald-800">
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-4 lg:divide-x divide-emerald-800/80">
              {highlights.slice(0, 4).map((item, idx) => {
                const Icons = [Users, GraduationCap, BookOpenCheck, BarChart3];
                const Icon = Icons[idx] ?? Users;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3.5 lg:px-5 lg:first:pl-0"
                  >
                    <div className="w-11 h-11 rounded-full bg-emerald-800/70 flex items-center justify-center shrink-0 text-amber-300">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-none tabular-nums">
                        {item.value}
                      </div>
                      <div className="text-xs text-emerald-200/90 font-medium mt-1">
                        {item.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Our Learning Programs 5-Column Grid */}
      <section className="py-12 border-t border-slate-100 dark:border-emerald-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-1.5 bg-[#ea580c] rounded-full" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                Our Learning Programs
              </h2>
            </div>

            <Link
              to="/programs"
              className="inline-flex items-center gap-1.5 min-h-11 md:min-h-0 text-sm font-bold text-[#063a23] dark:text-emerald-300 hover:text-[#c2410c] transition-colors"
            >
              <span>View All Programs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {PROGRAM_CARDS.map((prog) => (
              <Link
                key={prog.id}
                to={`/courses?category=${encodeURIComponent(prog.category)}`}
                className={`${prog.cardBg} rounded-2xl p-5 flex flex-col justify-between border shadow-xs hover:shadow-md transition-all group focus-visible:outline-2 focus-visible:outline-orange-500`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#051a11] flex items-center justify-center shadow-xs border border-white/80 dark:border-emerald-900 shrink-0">
                      {renderProgramIcon(prog.iconType, prog.iconColor)}
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
                      {prog.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed mb-5">
                    {prog.description}
                  </p>
                </div>

                <div className="flex justify-end">
                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full ${prog.btnBg} text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-12 border-t border-slate-100 dark:border-emerald-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div>
              <p className="text-xs font-extrabold text-[#c2410c] dark:text-orange-300 uppercase tracking-widest mb-1.5">
                Popular Cohorts
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                Featured Practical Courses
              </h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 min-h-11 md:min-h-0 text-sm font-bold text-[#063a23] dark:text-emerald-300 hover:text-[#c2410c] transition-colors"
            >
              <span>Explore Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <article
                  key={course.id}
                  className="bg-white dark:bg-[#071e15] rounded-2xl border border-slate-200/90 dark:border-emerald-900 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-emerald-950">
                    <ResilientImage
                      src={course.imageUrl}
                      alt={course.title}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs font-medium text-slate-500 dark:text-emerald-300/80 mb-1.5">
                      <span>{course.category}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{course.level}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{course.durationLabel}</span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base group-hover:text-[#063a23] dark:group-hover:text-emerald-300 transition-colors leading-snug mb-2">
                      <Link to={`/courses/${course.slug}`} className="hover:underline">
                        {course.title}
                      </Link>
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-emerald-100/75 line-clamp-2 leading-relaxed mb-4">
                      {course.description}
                    </p>

                    <div className="mt-auto pt-3 border-t border-slate-100 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-emerald-100">
                        <span className="font-semibold">{course.instructorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {course.rating}
                        </span>
                      </div>

                      <Link
                        to={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-9 px-3.5 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 hover:bg-[#063a23] dark:hover:bg-emerald-600 text-[#063a23] dark:text-emerald-200 hover:text-white text-xs font-bold transition-colors"
                      >
                        <span>{formatInr(course.priceInr, course.isFree)}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <AdvisoryBanner
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => navigate('/programs')}
        secondaryLabel="Compare Programs"
      />
    </div>
  );
};
