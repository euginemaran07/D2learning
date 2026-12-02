import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { domAnimation, LazyMotion, m, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Code2,
  Home,
  Layers,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import type { PaginatedResponse, ProgramDTO } from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { Tabs } from '../components/ui/Tabs';
import { ProgramDialog } from '../features/modals/ProgramDialog';

type TrackFilter = 'all' | 'tech' | 'hardware-stem' | 'career';

export const ProgramsPage: React.FC = () => {
  const { openCounseling, settings } = useOutletContext<PublicOutletContext>();
  const navigate = useNavigate();
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [selectedProgram, setSelectedProgram] = useState<ProgramDTO | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['programs'],
    queryFn: () => api.get<PaginatedResponse<ProgramDTO>>('/programs?limit=50'),
  });

  const programs = (data?.data ?? []).filter((prog) => {
    if (trackFilter === 'all') return true;
    if (trackFilter === 'tech') {
      return (
        prog.categoryFilter === 'Programming & Dev' ||
        prog.categoryFilter === 'Data Science & AI'
      );
    }
    if (trackFilter === 'hardware-stem') {
      return (
        prog.categoryFilter === 'Electronics & IoT' ||
        prog.categoryFilter === 'Academic Foundation'
      );
    }
    return prog.categoryFilter === 'Skill & Career Dev';
  });

  return (
    <div>
      <PageMeta
        title="Learning Programs"
        description="Structured, career-aligned learning pathways in Software Engineering, AI, Embedded IoT, STEM, and Placement Readiness."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-emerald-300 mb-3 sm:mb-4"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-0 hover:text-emerald-800 dark:hover:text-white"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span>/</span>
          <span className="text-[#063a23] dark:text-white font-bold">Programs</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-emerald-900 pb-6">
          <div>
            <p className="text-xs font-bold text-[#063a23] dark:text-emerald-400 uppercase tracking-wider mb-2">
              Curated Learning Pathways
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
              Learning <span className="text-[#c2410c] dark:text-orange-400">Programs</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-emerald-100/80 max-w-3xl leading-relaxed">
              Structured pathways engineered to take you from foundational principles to
              production proficiency with weekly mentor feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 rounded-xl px-4 py-2.5 shadow-xs text-xs font-semibold text-slate-600 dark:text-emerald-200 tabular-nums self-start md:self-auto">
            <span>
              Next Cohort:{' '}
              <strong className="text-slate-900 dark:text-white">
                {settings?.nextCohortLabel ?? 'December 2026'}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-emerald-800">|</span>
            <span className="text-emerald-700 dark:text-emerald-300 font-bold">
              {data?.data.length ?? 5} Tracks Available
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-orange-50/30 dark:from-[#071e15] dark:via-[#061811] dark:to-[#18110a] rounded-3xl border border-emerald-100 dark:border-emerald-900 shadow-xs p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                Featured Cohort Methodology
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-emerald-950 dark:text-white tracking-tight">
                Build Skills for What’s Next
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                Every track blends conceptual clarity, production code reviews, and verified
                capstone deliverables.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  '1-on-1 Dedicated Mentor Code Reviews',
                  'Real-World Capstone Industry Projects',
                  'Placement & Mock Interview Sprints',
                  'QR-Verifiable Micro-Credentials',
                ].map((txt) => (
                  <div key={txt} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-emerald-100">
                      {txt}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white dark:border-emerald-900">
                <ResilientImage
                  src="/media/hero_academy_workspace"
                  alt="Student working on D2 Learning software and hardware labs"
                  priority
                  className="w-full h-72 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="learning-paths" className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 pb-4 border-b border-slate-200 dark:border-emerald-900 gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Choose Your Learning Path
            </h2>
            <p className="text-sm text-slate-600 dark:text-emerald-200/80 mt-1">
              Filter specialized tracks by discipline.
            </p>
          </div>

          <Tabs
            value={trackFilter}
            onChange={setTrackFilter}
            items={[
              { id: 'all', label: 'All Tracks' },
              { id: 'tech', label: 'Software & AI' },
              { id: 'hardware-stem', label: 'IoT & STEM' },
              { id: 'career', label: 'Career' },
            ]}
          />
        </div>

        {isLoading ? (
          <CardGridSkeleton count={5} />
        ) : (
          <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {programs.map((program) => (
                  <m.article
                    key={program.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`bg-white dark:bg-[#071e15] rounded-2xl border border-slate-200 dark:border-emerald-900 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col group ${
                      program.wideCard && trackFilter === 'all' ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <div className="relative h-52 overflow-hidden bg-slate-100 dark:bg-emerald-950">
                      <ResilientImage
                        src={program.imageUrl}
                        alt={program.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-1.5">
                          <span>{program.badge}</span>
                          <span className="mx-1.5">·</span>
                          <span className="text-slate-500 dark:text-emerald-200/70">
                            {program.levelTag}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                          {program.title}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-emerald-100/80 mt-2 leading-relaxed">
                          {program.summary}
                        </p>

                        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-emerald-900 text-xs font-medium text-slate-600 dark:text-emerald-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                              Duration
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                              {program.duration}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Zap className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                              Level
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {program.level}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Layers className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                              Curriculum
                            </span>
                            <span className="font-bold text-emerald-800 dark:text-emerald-300">
                              {program.curriculumSummary}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-500 dark:text-emerald-300/80">
                          {program.footerNote}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedProgram(program)}
                          className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-9 px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-[#063a23] dark:text-emerald-200 font-bold text-xs hover:bg-[#063a23] dark:hover:bg-emerald-600 hover:text-white transition-colors"
                        >
                          <span>View Program</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </m.article>
                ))}
              </div>
            </LazyMotion>
          </MotionConfig>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <div className="bg-white dark:bg-[#071e15] rounded-3xl border border-slate-200 dark:border-emerald-900 shadow-xs p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Video,
                title: 'Learning Format',
                desc: 'Hybrid live weekend sessions paired with on-demand modules and sandboxes.',
              },
              {
                icon: Users,
                title: 'Mentor Support',
                desc: 'Weekly 1:1 mentor syncs, TA doubt clearance, and structured feedback.',
              },
              {
                icon: Code2,
                title: 'Practical Projects',
                desc: '4+ portfolio capstones reviewed against production standards.',
              },
              {
                icon: Award,
                title: 'Credentials',
                desc: 'QR-verifiable Root Academy certificates upon project completion.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-[#063a23] dark:text-emerald-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <AdvisoryBanner
        title="Ready to accelerate your learning journey?"
        subtitle="Speak with our Academic Advisors for personalized track mapping."
        secondaryLabel="Explore Courses"
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => navigate('/courses')}
      />

      <ProgramDialog
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
        onBookCounseling={(track) => openCounseling(track)}
      />
    </div>
  );
};
