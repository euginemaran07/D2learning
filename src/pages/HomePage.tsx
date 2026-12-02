import React from 'react';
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
import {
  COURSES_DATA,
  HOME_PROGRAMS_SUMMARY,
  IMAGES,
} from '../data/academyData';
import { CourseCategory, CourseItem, PageRoute } from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { ResilientImage } from '../components/ResilientImage';
import logoFull from '../assets/images/d2_logo_full.png';

interface HomePageProps {
  onNavigate: (page: PageRoute, category?: CourseCategory) => void;
  onOpenIntro: () => void;
  onSelectCourse: (course: CourseItem) => void;
  onScheduleCall: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenIntro,
  onSelectCourse,
  onScheduleCall,
}) => {
  const featuredCourses = COURSES_DATA.slice(0, 3);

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
    <div className="relative">
      {/* Homepage Background Logo Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <img
          src={logoFull}
          alt=""
          className="w-[340px] sm:w-[480px] lg:w-[600px] max-w-[85vw] h-auto object-contain opacity-[0.08]"
        />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 bg-transparent pt-8 pb-12 overflow-hidden">
        {/* Soft Decorative Leaves on Far Left */}
        <div
          className="absolute -left-12 top-10 pointer-events-none opacity-40 select-none hidden md:block"
          aria-hidden="true"
        >
          <div className="w-24 h-40 bg-emerald-400/30 leaf-shape rotate-45 transform" />
          <div className="w-16 h-28 bg-emerald-300/40 leaf-shape -rotate-12 transform -mt-10 ml-8" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-6 z-10">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-[#0c462e] border border-emerald-200/70 px-3.5 py-1.5 rounded-lg text-xs font-bold mb-5">
                <GraduationCap className="w-4 h-4 text-emerald-800" />
                <span>Next-Gen Learning Academy</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] leading-[1.12] font-extrabold text-slate-900 tracking-tight mb-4">
                Learn <span className="text-[#063a23]">·</span> Practice{' '}
                <span className="text-[#063a23]">·</span>{' '}
                <span className="text-orange-500">Grow</span>
                <br />
                with D2 Learning
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mb-7 font-normal">
                Build strong concepts, gain practical skills and prepare for a future-ready career with expert guidance, structured programs and real-world learning.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 mb-7">
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex items-center gap-2 bg-[#063a23] hover:bg-emerald-900 text-white px-6 py-3 rounded-lg text-sm font-semibold shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenIntro}
                  className="inline-flex items-center gap-2.5 border border-slate-300 text-slate-800 px-5 py-3 rounded-lg text-sm font-semibold hover:border-slate-400 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center text-white">
                    <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                  </span>
                  <span>Watch Intro</span>
                </button>
              </div>

              {/* Trust Checkpoints */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs sm:text-sm font-semibold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-orange-500 stroke-[3]" />
                  <span>Expert Mentors</span>
                </div>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">|</span>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-orange-500 stroke-[3]" />
                  <span>Hands-on Learning</span>
                </div>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">|</span>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-orange-500 stroke-[3]" />
                  <span>Real Projects</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual with Signature Curved Frame */}
            <div className="lg:col-span-6 relative mt-4 lg:mt-0">
              <div className="relative overflow-hidden rounded-3xl lg:rounded-l-[140px] lg:rounded-r-2xl border-4 lg:border-l-[6px] border-amber-400/90 shadow-2xl bg-white aspect-[16/10] sm:aspect-[16/9]">
                <ResilientImage
                  src={IMAGES.heroWorkspace}
                  alt="D2 Learning Root Academy Engineering Desk Workspace"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Key Stats Floating Banner */}
          <div className="mt-10 sm:mt-12 bg-[#063a23] text-white rounded-2xl sm:rounded-full py-5 px-6 sm:px-10 shadow-xl border border-emerald-800">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-4 divide-y lg:divide-y-0 lg:divide-x divide-emerald-800/80">
              <div className="flex items-center gap-3.5 pt-2 sm:pt-0 lg:px-4 first:pl-0">
                <div className="w-11 h-11 rounded-full bg-emerald-800/70 flex items-center justify-center shrink-0 text-amber-400">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none tabular-nums">
                    5,000+
                  </div>
                  <div className="text-xs text-emerald-200/85 font-medium mt-1">
                    Active Learners
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-3 sm:pt-0 lg:px-6">
                <div className="w-11 h-11 rounded-full bg-emerald-800/70 flex items-center justify-center shrink-0 text-amber-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none tabular-nums">
                    50+
                  </div>
                  <div className="text-xs text-emerald-200/85 font-medium mt-1">
                    Expert Mentors
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-3 sm:pt-0 lg:px-6">
                <div className="w-11 h-11 rounded-full bg-emerald-800/70 flex items-center justify-center shrink-0 text-amber-400">
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none tabular-nums">
                    100+
                  </div>
                  <div className="text-xs text-emerald-200/85 font-medium mt-1">
                    Structured Courses
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-3 sm:pt-0 lg:px-6">
                <div className="w-11 h-11 rounded-full bg-emerald-800/70 flex items-center justify-center shrink-0 text-amber-400">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none tabular-nums">
                    95%
                  </div>
                  <div className="text-xs text-emerald-200/85 font-medium mt-1">
                    Learner Satisfaction
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Learning Programs 5-Column Grid */}
      <section className="relative z-10 py-12 bg-transparent border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-1.5 bg-orange-500 rounded-full" aria-hidden="true" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Our Learning Programs
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('programs')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-800 transition-colors cursor-pointer"
            >
              <span>View All Programs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {HOME_PROGRAMS_SUMMARY.map((prog) => (
              <div
                key={prog.id}
                onClick={() => onNavigate('courses', prog.category)}
                className={`${prog.cardBg} rounded-2xl p-5 flex flex-col justify-between border shadow-xs hover:shadow-md transition-all cursor-pointer group`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-xs border border-white/80 shrink-0">
                      {renderProgramIcon(prog.iconType, prog.iconColor)}
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">
                      {prog.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal mb-5">
                    {prog.description}
                  </p>
                </div>

                <div className="flex justify-end">
                  <span
                    aria-label={`Explore ${prog.title}`}
                    className={`w-8 h-8 rounded-full ${prog.btnBg} text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="relative z-10 py-12 bg-transparent border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-1.5">
                Popular Cohorts
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Featured Practical Courses
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#063a23] hover:text-orange-600 transition-colors cursor-pointer"
            >
              <span>Explore Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <article
                key={course.id}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-medium text-slate-500 mb-1.5">
                    <span>{course.category}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{course.level}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{course.durationLabel}</span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base group-hover:text-[#063a23] transition-colors leading-snug mb-2">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {course.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-700">
                      <span className="font-semibold">{course.instructor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-bold text-amber-700 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        {course.rating}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#eaf5ee] hover:bg-[#063a23] text-[#063a23] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>View Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AdvisoryBanner
        onScheduleCall={onScheduleCall}
        onSecondaryAction={() => onNavigate('programs')}
        secondaryLabel="Compare Programs"
      />
    </div>
  );
};
