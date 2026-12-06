import React from 'react';
import { ArrowRight, CalendarCheck, MessageCircle } from 'lucide-react';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';

interface AdvisoryBannerProps {
  title?: string;
  subtitle?: string;
  secondaryLabel?: string;
  onScheduleCall: () => void;
  onSecondaryAction: () => void;
}

export const AdvisoryBanner: React.FC<AdvisoryBannerProps> = ({
  title = 'Ready to start learning the easy way?',
  subtitle = `${ACADEMY_CONFIG.tagline} — join online or offline classes in English and Tamil for Abacus, Vedic Maths, Finger Math, Phonics, and Rubik’s Cube.`,
  secondaryLabel = 'Book Demo Form',
  onSecondaryAction,
}) => {
  return (
    <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      <div className="bg-gradient-to-r from-[#172347] via-[#1f2f5c] to-[#172347] rounded-3xl p-6 sm:p-11 text-white shadow-xl border-2 border-[#F8B91E]/60 relative overflow-hidden">
        <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-[#F8B91E]/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-[#3AA6F0]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-7">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#F8B91E] mb-2">
              {ACADEMY_CONFIG.names.primary}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
              {title}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            <a
              href={buildAcademyWhatsAppLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-12 px-5 sm:px-6 py-3.5 rounded-xl bg-[#2E7D32] hover:bg-[#236327] text-white font-bold text-sm shadow-lg transition-all text-center sm:whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Book Free Demo on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/25 transition-all text-center sm:whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4 text-[#F8B91E]" aria-hidden="true" />
              <span>{secondaryLabel}</span>
              <ArrowRight className="w-4 h-4 text-[#F8B91E]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
