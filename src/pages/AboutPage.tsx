import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  Check,
  Code2,
  GraduationCap,
  Home,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { IMAGES, MENTORS_DATA } from '../data/academyData';
import { MentorProfile, PageRoute } from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectMentor: (mentor: MentorProfile) => void;
  onScheduleCall: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  onSelectMentor,
  onScheduleCall,
}) => {
  const [showAllMentors, setShowAllMentors] = useState(false);

  const displayedMentors = showAllMentors
    ? MENTORS_DATA
    : MENTORS_DATA.filter((m) => m.featured);

  const getMentorCardTheme = (tone: MentorProfile['accentTone']) => {
    switch (tone) {
      case 'orange':
        return {
          bg: 'from-[#fff7ee] via-orange-50 to-amber-50',
          ring: 'bg-[#f07412] text-white',
          sub: 'text-[#d86208]',
        };
      case 'teal':
        return {
          bg: 'from-[#f0f9f9] via-teal-50 to-emerald-50',
          ring: 'bg-teal-700 text-white',
          sub: 'text-teal-800',
        };
      default:
        return {
          bg: 'from-[#f0faf5] via-emerald-50 to-teal-50',
          ring: 'bg-[#053d2f] text-white',
          sub: 'text-[#05623e]',
        };
    }
  };

  return (
    <div className="flex-grow">
      {/* Hero Breadcrumb & Intro */}
      <section className="relative pt-8 pb-12 overflow-hidden bg-gradient-to-b from-[#f4fbf7] to-white border-b border-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-semibold text-gray-500 mb-6"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-emerald-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-gray-400" />
              <span>Home</span>
            </button>
            <span className="text-gray-300">/</span>
            <span className="text-orange-600 font-bold">About Us</span>
          </nav>

          <div className="text-center max-w-3xl mx-auto mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
              About D2 Learning Root Academy
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#042f2e] tracking-tight leading-tight">
              Learning That Builds{' '}
              <span className="text-[#ea580c] underline decoration-orange-300 underline-offset-4">
                Confidence
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              Empowering curious minds and aspiring professionals with practical, mentor-led engineering education, foundational mastery, and industry-grade real-world projects.
            </p>
          </div>
        </div>
      </section>

      {/* Story Two-Column Section */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-orange-600 font-bold text-xs uppercase tracking-widest mb-2">
                  <span className="w-6 h-0.5 bg-orange-500 inline-block" aria-hidden="true" />
                  <span>Our Story &amp; Philosophy</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug">
                  Democratizing quality tech education through deep conceptual clarity and compassionate mentorship.
                </h2>
              </div>

              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                At <strong className="text-[#042f2e]">D2 Learning Root Academy</strong>, we bridge the persistent divide between abstract academic textbooks and real engineering practice. Founded by veteran educators and passionate engineering leaders, our core philosophy is simple:{' '}
                <span className="text-gray-800 font-semibold">
                  when roots are strong, branches flourish naturally.
                </span>
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">
                      Active, Problem-Based Learning
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-normal">
                      Theory is instantly validated with working code repositories, embedded circuit simulation, and peer code reviews.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-orange-50/70 border border-orange-100">
                  <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0">
                    <Star className="w-4 h-4 fill-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">
                      Commitment to Future-Ready Skills
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-normal">
                      Curriculums updated quarterly covering distributed architecture, applied generative AI, real-time IoT firmware, and foundational mathematics.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-gray-700 font-semibold">
                <span className="inline-flex items-center gap-1.5 text-emerald-800">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Expert Mentors
                </span>
                <span className="text-gray-300" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-800">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Hands-on Learning
                </span>
                <span className="text-gray-300" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-800">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Real Projects
                </span>
              </div>
            </div>

            {/* Right Column: Campus & Collaboration Image */}
            <div className="lg:col-span-6 relative">
              <div className="p-2.5 rounded-3xl bg-gradient-to-tr from-emerald-100 via-white to-orange-100 shadow-xl border border-gray-100">
                <div className="overflow-hidden rounded-2xl relative group">
                  <ResilientImage
                    src={IMAGES.campusHub}
                    alt="D2 Learning mentors and students collaborating around project table"
                    className="w-full h-[360px] sm:h-[400px] object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-lg border border-emerald-100 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Star className="w-4 h-4 fill-white" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-gray-900 leading-tight tabular-nums">
                        98% Mentor Rating
                      </div>
                      <div className="text-[11px] font-medium text-emerald-700">
                        Verified Academic Excellence
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics Ribbon */}
      <section className="py-6 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="bg-[#053d2f] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-emerald-800/60 tabular-nums">
              <div className="flex items-center space-x-4 pt-2 md:pt-0 md:px-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-800/70 border border-emerald-600/40 flex items-center justify-center text-orange-400 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    5,000+
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-emerald-200/90">
                    Active Learners
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-4 md:pt-0 md:px-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-800/70 border border-emerald-600/40 flex items-center justify-center text-amber-400 shrink-0">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    50+
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-emerald-200/90">
                    Expert Mentors
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-4 md:pt-0 md:px-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-800/70 border border-emerald-600/40 flex items-center justify-center text-orange-400 shrink-0">
                  <BookOpenCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    100+
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-emerald-200/90">
                    Structured Courses
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-4 md:pt-0 md:px-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-800/70 border border-emerald-600/40 flex items-center justify-center text-amber-300 shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    95%
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-emerald-200/90">
                    Learner Satisfaction
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Makes D2 Different */}
      <section className="py-16 bg-[#f8fdfa] border-y border-emerald-100/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-orange-600 font-bold text-xs uppercase tracking-widest mb-2">
              Our Pillars
            </div>
            <h2 className="text-3xl font-extrabold text-[#042f2e] tracking-tight">
              What Makes D2 Different
            </h2>
            <p className="mt-3 text-slate-600 text-sm">
              We reject passive video-watching. Our academy focuses on true capability through real-time feedback, deep theory, and portfolio engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-5 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                1-on-1 Expert Mentors
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated technical guidance from seasoned engineers, researchers, and university educators who review your code weekly.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Hands-on Learning
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Interactive cloud sandboxes, physical hardware development kits, and simulated industrial engineering environments.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-5 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Real Industry Projects
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Build production-ready industry capstones held to strict git pull-request standards and performance benchmarking.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-5 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Career-Focused Guidance
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Resume critiques, behavioral mock interviews, company referral networks, and lifelong access to alumni forums.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Lead Mentors */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="text-orange-600 font-bold text-xs uppercase tracking-widest mb-2">
                Our Educators
              </div>
              <h2 className="text-3xl font-extrabold text-[#042f2e] tracking-tight">
                Meet Our Lead Mentors
              </h2>
              <p className="mt-2 text-slate-600 text-sm max-w-xl">
                Learn directly from practitioners with proven industry track records and a lifelong passion for teaching.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllMentors((prev) => !prev)}
              className="inline-flex items-center text-sm font-bold text-[#042f2e] hover:text-orange-600 transition-colors cursor-pointer"
            >
              <span>
                {showAllMentors ? 'Show Featured Mentors' : 'View All Faculty Directory'}
              </span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {displayedMentors.map((mentor) => {
              const theme = getMentorCardTheme(mentor.accentTone);
              return (
                <article
                  key={mentor.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all flex flex-col group"
                >
                  {/* Custom Geometric Portrait Header */}
                  <div
                    className={`relative h-56 bg-gradient-to-br ${theme.bg} flex flex-col items-center justify-center p-6 border-b border-gray-100 overflow-hidden`}
                  >
                    <svg
                      className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
                      viewBox="0 0 320 200"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="280" cy="30" r="65" stroke="currentColor" strokeWidth="1" className="text-emerald-700" />
                      <circle cx="40" cy="180" r="55" stroke="currentColor" strokeWidth="1" className="text-orange-500" />
                    </svg>
                    <div
                      className={`w-20 h-20 rounded-2xl ${theme.ring} flex items-center justify-center text-2xl font-extrabold shadow-md relative z-10 group-hover:scale-105 transition-transform`}
                    >
                      {mentor.initials}
                    </div>
                    <p className="mt-3 text-xs font-bold text-slate-700 relative z-10">
                      {mentor.badge} · {mentor.studentsMentored}
                    </p>
                  </div>

                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{mentor.name}</h3>
                      <p className={`mt-1 text-xs font-semibold ${theme.sub}`}>
                        {mentor.role}
                      </p>
                      <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                        {mentor.bio}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>Core: {mentor.coreSkills}</span>
                      <button
                        type="button"
                        onClick={() => onSelectMentor(mentor)}
                        className="text-emerald-700 font-bold hover:text-emerald-900 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <AdvisoryBanner
        title="Ready to grow your technical roots with us?"
        subtitle="Join thousands of learners mastering real-world skills with personalized mentor support and career-aligned curriculums."
        secondaryLabel="Explore Courses"
        onScheduleCall={onScheduleCall}
        onSecondaryAction={() => onNavigate('courses')}
      />
    </div>
  );
};
