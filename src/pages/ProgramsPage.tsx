import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Code2,
  Download,
  Home,
  Layers,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { IMAGES, PROGRAMS_DATA } from '../data/academyData';
import { CourseCategory, PageRoute, ProgramTrack } from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { triggerTextDownload } from '../components/Modals';
import { ResilientImage } from '../components/ResilientImage';

interface ProgramsPageProps {
  onNavigate: (page: PageRoute, category?: CourseCategory) => void;
  onSelectProgram: (program: ProgramTrack) => void;
  onScheduleCall: () => void;
  onShowToast: (msg: string) => void;
}

type TrackFilter = 'all' | 'tech' | 'hardware-stem' | 'career';

export const ProgramsPage: React.FC<ProgramsPageProps> = ({
  onNavigate,
  onSelectProgram,
  onScheduleCall,
  onShowToast,
}) => {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');

  const filteredPrograms = PROGRAMS_DATA.filter((prog) => {
    if (trackFilter === 'all') return true;
    if (trackFilter === 'tech') {
      return prog.id === 'track-fullstack' || prog.id === 'track-ai';
    }
    if (trackFilter === 'hardware-stem') {
      return prog.id === 'track-iot' || prog.id === 'track-stem';
    }
    return prog.id === 'track-career';
  });

  const handleDownloadBrochure = () => {
    triggerTextDownload(
      'D2-Learning-Programs-Brochure-2026.txt',
      `D2 LEARNING ROOT ACADEMY - LEARNING PROGRAMS BROCHURE\n\n${PROGRAMS_DATA.map(
        (p) =>
          `TRACK: ${p.title}\nDuration: ${p.duration} | Level: ${p.level}\nSummary: ${p.summary}\nDeliverables: ${p.deliverables.join(', ')}\n`
      ).join('\n---\n\n')}`
    );
    onShowToast('Downloaded D2 Learning Programs Brochure.');
  };

  return (
    <div>
      {/* Breadcrumb & Intro Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center space-x-2 text-xs font-semibold text-gray-500 mb-4"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-1.5 hover:text-emerald-800 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-emerald-800" />
            <span>Home</span>
          </button>
          <span>/</span>
          <span className="text-emerald-900 font-bold">Programs</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200/80 pb-6">
          <div>
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
              Curated Learning Pathways
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900">
              Learning <span className="text-[#f26522]">Programs</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-3xl leading-relaxed">
              Structured, career-aligned learning pathways designed to take you from foundational concepts to industry-grade proficiency with personalized mentorship and portfolio-ready outcomes.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-3 self-start md:self-auto bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-xs text-xs font-semibold text-gray-600 whitespace-nowrap tabular-nums">
            <span>
              Next Cohort: <strong className="text-gray-900">November 2026</strong>
            </span>
            <span className="text-gray-300">|</span>
            <span className="text-emerald-700 font-bold">5 Tracks Available</span>
          </div>
        </div>
      </section>

      {/* Hero Featured Track */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-orange-50/30 rounded-3xl border border-emerald-100/90 shadow-xs p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Featured Learning Track · Cohort 2026
              </p>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight leading-tight">
                Build Skills for What’s Next
              </h2>

              <p className="text-base text-gray-600 leading-relaxed">
                Step into immersive, end-to-end learning journeys engineered alongside top industry practitioners. Master high-demand technical capabilities through guided projects, live mentor feedback, and verified milestone credentials.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  {
                    text: '1-on-1 Dedicated Mentor Guidance & Code Reviews',
                    tone: 'bg-orange-100 text-orange-600',
                  },
                  {
                    text: 'Real-World Capstone Industry Projects',
                    tone: 'bg-emerald-100 text-emerald-700',
                  },
                  {
                    text: 'Job & Placement Readiness Assurance',
                    tone: 'bg-emerald-100 text-emerald-700',
                  },
                  {
                    text: 'Accredited Micro-Credentials & Certifications',
                    tone: 'bg-orange-100 text-orange-600',
                  },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-2.5">
                    <span
                      className={`shrink-0 w-5 h-5 rounded-full ${item.tone} flex items-center justify-center mt-0.5`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-sm font-semibold text-gray-800">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <a
                  href="#learning-paths"
                  className="bg-[#f26522] hover:bg-orange-600 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Explore Programs</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={handleDownloadBrochure}
                  className="bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-bold text-sm px-6 py-3.5 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-800" />
                  <span>Download Brochure</span>
                </button>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white">
                <ResilientImage
                  src={IMAGES.heroWorkspace}
                  alt="Focused student learning software and electronics at D2 Learning Root Academy"
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />
              </div>

              <div className="sm:absolute sm:-bottom-5 sm:left-4 mt-4 sm:mt-0 bg-white/95 backdrop-blur-md border border-emerald-100 rounded-xl p-3.5 shadow-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <p className="text-[11px] uppercase font-semibold text-gray-500">
                    Verified Outcome
                  </p>
                  <p className="text-sm font-extrabold text-emerald-950 tabular-nums">
                    98% Placement &amp; Graduation Success
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Choose Your Learning Path Grid */}
      <section id="learning-paths" className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 pb-4 border-b border-gray-200 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-1 bg-[#f26522] rounded-full" aria-hidden="true" />
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-900">
                Career-Aligned Curriculums
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
              Choose Your Learning Path
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Explore 5 specialized tracks structured for students, engineers, and ambitious career switchers.
            </p>
          </div>

          {/* Interactive Track Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All 5 Tracks' },
                { id: 'tech', label: 'Software & AI' },
                { id: 'hardware-stem', label: 'IoT & STEM' },
                { id: 'career', label: 'Career' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTrackFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  trackFilter === tab.id
                    ? 'bg-[#0b3d2c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPrograms.map((program) => (
            <article
              key={program.id}
              className={`bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group ${
                program.wideCard && trackFilter === 'all' ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="relative h-52 overflow-hidden bg-gray-100">
                <ResilientImage
                  src={program.image}
                  alt={program.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-emerald-800 mb-1.5">
                    <span>{program.badge}</span>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-500">{program.levelTag}</span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-800 transition-colors">
                    {program.title}
                  </h3>

                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    {program.summary}
                  </p>

                  <div
                    className={`mt-5 pt-4 border-t border-gray-100 text-xs font-medium text-gray-600 ${
                      program.wideCard && trackFilter === 'all'
                        ? 'grid grid-cols-1 sm:grid-cols-3 gap-3'
                        : 'space-y-2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Clock className="w-4 h-4 text-emerald-700" />
                        Duration:
                      </span>
                      <span className="font-bold text-gray-900 tabular-nums">
                        {program.duration}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Zap className="w-4 h-4 text-emerald-700" />
                        Level:
                      </span>
                      <span className="font-bold text-gray-900">{program.level}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Layers className="w-4 h-4 text-emerald-700" />
                        Curriculum:
                      </span>
                      <span className="font-bold text-emerald-800 tabular-nums">
                        {program.curriculumSummary}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">
                    {program.footerNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProgram(program)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-900 font-bold text-xs hover:bg-emerald-900 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>View Program</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Comparison Matrix Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xs p-6 sm:p-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs uppercase font-extrabold tracking-widest text-emerald-700">
              Guaranteed Standards
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              The D2 Learning Guarantee Across All Tracks
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Every enrolled student receives standard academic excellence and comprehensive support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
            <div className="pt-4 lg:pt-0 lg:px-4 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-gray-900 text-base">Learning Format</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Hybrid &amp; live interactive sessions, self-paced coding sandboxes, and flexible weekend schedule arrangements tailored for working professionals.
              </p>
            </div>

            <div className="pt-4 lg:pt-0 lg:px-4 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-gray-900 text-base">Mentor Support</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                1:1 weekly mentor syncs, dedicated technical TA access, and around-the-clock asynchronous doubt clearance directly inside our platform.
              </p>
            </div>

            <div className="pt-4 lg:pt-0 lg:px-4 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-gray-900 text-base">Practical Projects</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                4+ portfolio-grade capstones with GitHub validation, automated testing benchmarks, and comprehensive senior code review audits.
              </p>
            </div>

            <div className="pt-4 lg:pt-0 lg:px-4 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-gray-900 text-base">Certificate Details</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Globally verifiable QR credentials, university partner co-branded diplomas, and instant one-click verified LinkedIn certification badges.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AdvisoryBanner
        title="Ready to accelerate your learning journey? Speak with our Academic Advisors today."
        subtitle="Get personalized guidance on selecting learning tracks, university project reviews, or career development bootcamps."
        secondaryLabel="Download Syllabus PDF"
        onScheduleCall={onScheduleCall}
        onSecondaryAction={handleDownloadBrochure}
      />
    </div>
  );
};
