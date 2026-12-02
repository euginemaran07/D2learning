import React from 'react';
import { ArrowRight, CalendarCheck, FileDown } from 'lucide-react';
import { PageRoute } from '../types';

interface AdvisoryBannerProps {
  title?: string;
  subtitle?: string;
  secondaryLabel?: string;
  onScheduleCall: () => void;
  onSecondaryAction: () => void;
  onNavigate?: (page: PageRoute) => void;
}

export const AdvisoryBanner: React.FC<AdvisoryBannerProps> = ({
  title = 'Ready to grow your technical roots with us?',
  subtitle = 'Join thousands of learners mastering real-world skills with personalized mentor support and career-aligned curriculums.',
  secondaryLabel = 'Explore Courses',
  onScheduleCall,
  onSecondaryAction,
}) => {
  return (
    <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <div className="bg-gradient-to-r from-[#063a23] via-[#0a3826] to-[#042718] rounded-3xl p-8 sm:p-11 text-white shadow-xl border border-emerald-900/70 relative overflow-hidden">
        <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-[#f07412]/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-7">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-2">
              Empower Your Career
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {title}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-emerald-100/90 leading-relaxed font-normal">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={onScheduleCall}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#f07412] to-[#ea580c] hover:from-[#ea580c] hover:to-[#d86208] text-white font-bold text-sm shadow-lg shadow-orange-950/30 transition-all whitespace-nowrap cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Schedule Free Mentor Call</span>
            </button>

            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-100 hover:text-white font-semibold text-sm border border-emerald-600/50 transition-all whitespace-nowrap cursor-pointer"
            >
              {secondaryLabel.toLowerCase().includes('download') ? (
                <FileDown className="w-4 h-4 text-emerald-300" />
              ) : (
                <ArrowRight className="w-4 h-4 text-emerald-300" />
              )}
              <span>{secondaryLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
