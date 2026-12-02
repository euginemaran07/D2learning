import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  Check,
  Code2,
  Home,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import type { MentorDTO, PaginatedResponse } from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { Avatar } from '../components/ui/Avatar';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { MentorDialog } from '../features/modals/MentorDialog';

export const AboutPage: React.FC = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const navigate = useNavigate();
  const [showAllMentors, setShowAllMentors] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<MentorDTO | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['mentors'],
    queryFn: () => api.get<PaginatedResponse<MentorDTO>>('/mentors?limit=50'),
  });

  const allMentors = data?.data ?? [];
  const displayedMentors = showAllMentors ? allMentors : allMentors.filter((m) => m.featured);

  return (
    <div className="flex-grow">
      <PageMeta
        title="About Us & Faculty Mentors"
        description="Meet D2 Learning Root Academy educators and discover our hands-on, root-first engineering methodology."
      />

      <section className="pt-8 pb-12 bg-gradient-to-b from-[#f4fbf7] to-white dark:from-[#071e15] dark:to-[#04140d] border-b border-emerald-50 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-emerald-300 mb-6"
          >
            <Link
              to="/"
              className="hover:text-emerald-700 inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[#c2410c] dark:text-orange-300 font-bold">About Us</span>
          </nav>

          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-3">
              About D2 Learning Root Academy
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#042f2e] dark:text-white tracking-tight leading-tight">
              Learning That Builds <span className="text-[#ea580c]">Confidence</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-emerald-100/80 leading-relaxed">
              Empowering curious minds and aspiring engineers with mentor-led practical
              training, conceptual depth, and industry capstones.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
              When roots are strong, branches flourish naturally.
            </h2>
            <p className="text-slate-600 dark:text-emerald-100/80 leading-relaxed text-sm sm:text-base">
              Founded by veteran educators and engineering leads, D2 Learning bridges the
              divide between abstract academic textbooks and real-world engineering execution.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-emerald-50/70 dark:bg-[#071e15] border border-emerald-100 dark:border-emerald-900">
                <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Active, Problem-Based Learning
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/75 mt-1 leading-relaxed">
                    Every concept is validated with code repositories, embedded labs, and
                    pull-request reviews.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-orange-50/70 dark:bg-[#1a1109] border border-orange-100 dark:border-orange-900/50">
                <div className="w-8 h-8 rounded-lg bg-[#c2410c] text-white flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Quarterly Updated Curriculums
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/75 mt-1 leading-relaxed">
                    Covering modern TypeScript systems, PyTorch &amp; LLMs, real-time IoT, and
                    foundational math.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="p-2.5 rounded-3xl bg-gradient-to-tr from-emerald-100 via-white to-orange-100 dark:from-emerald-950 dark:via-[#071e15] dark:to-orange-950/40 shadow-xl">
              <div className="overflow-hidden rounded-2xl">
                <ResilientImage
                  src="/media/campus_mentorship_hub"
                  alt="D2 Learning mentors and students collaborating around project table"
                  className="w-full h-56 sm:h-72 lg:h-[360px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#f8fdfa] dark:bg-[#051810] border-y border-emerald-100/60 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[#c2410c] dark:text-orange-300 font-bold text-xs uppercase tracking-widest mb-2">
              Our Pillars
            </p>
            <h2 className="font-display text-3xl font-bold text-[#042f2e] dark:text-white">
              What Makes D2 Different
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Users,
                title: '1-on-1 Expert Mentors',
                desc: 'Weekly code reviews and guidance from seasoned practitioners.',
              },
              {
                icon: Code2,
                title: 'Hands-on Learning',
                desc: 'Cloud sandboxes, hardware kits, and realistic lab exercises.',
              },
              {
                icon: ShieldCheck,
                title: 'Real Industry Projects',
                desc: 'Capstones benchmarked against production engineering quality.',
              },
              {
                icon: Briefcase,
                title: 'Career Guidance',
                desc: 'Mock interviews, portfolio reviews, and hiring partner prep.',
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white dark:bg-[#071e15] p-6 rounded-2xl border border-emerald-100 dark:border-emerald-900 shadow-xs"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-[#063a23] dark:text-emerald-300 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-[#c2410c] dark:text-orange-300 font-bold text-xs uppercase tracking-widest mb-2">
                Our Educators
              </p>
              <h2 className="font-display text-3xl font-bold text-[#042f2e] dark:text-white">
                Meet Our Lead Mentors
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowAllMentors((p) => !p)}
              className="inline-flex items-center min-h-11 sm:min-h-0 text-sm font-bold text-[#042f2e] dark:text-emerald-300 hover:text-[#c2410c]"
            >
              <span>
                {showAllMentors
                  ? 'Show Featured Mentors'
                  : `View All (${allMentors.length}) Mentors`}
              </span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </button>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {displayedMentors.map((mentor) => (
                <article
                  key={mentor.id}
                  className="bg-white dark:bg-[#071e15] rounded-2xl border border-slate-200 dark:border-emerald-900 overflow-hidden hover:shadow-lg transition-all flex flex-col p-6 space-y-4"
                >
                  <div className="flex items-center gap-4">
                    <Avatar initials={mentor.initials} size="lg" tone={mentor.accentTone} />
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {mentor.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#c2410c] dark:text-orange-300">
                        {mentor.role}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-emerald-300/80 mt-0.5">
                        {mentor.badge} · {mentor.studentsMentored}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed flex-1">
                    {mentor.bio}
                  </p>

                  <div className="pt-4 border-t border-slate-100 dark:border-emerald-900 flex items-center justify-between text-xs gap-2">
                    <span className="text-slate-500 dark:text-emerald-300/80 truncate mr-2">
                      Core: {mentor.coreSkills}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedMentor(mentor)}
                      className="min-h-11 sm:min-h-9 px-3 sm:px-1 text-emerald-800 dark:text-emerald-300 font-bold hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <AdvisoryBanner
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => navigate('/courses')}
      />

      <MentorDialog
        mentor={selectedMentor}
        onClose={() => setSelectedMentor(null)}
        onBookCall={() => openCounseling()}
      />
    </div>
  );
};
