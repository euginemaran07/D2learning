import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Globe,
  Home,
  MessageCircle,
  Sparkles,
  Trees,
} from 'lucide-react';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { PageMeta } from '../components/PageMeta';
import { ChalkEquation, NumberLineDivider } from '../components/MathMotifs';
import { Button } from '../components/ui/Button';

export const AboutPage: React.FC = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d] pb-20">
      <PageMeta
        title={`About Us | ${ACADEMY_CONFIG.names.primary}`}
        description="Learn the story behind D2 Learning Root Academy (D2 Tuition Center / Devaraj Dhana Lakshmi Tuition) — Learn, Explore, Grow, Achieve in math, brain games & languages."
      />

      <section className="pt-8 pb-12 math-grid-bg border-b border-amber-200/60 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-emerald-300 mb-6"
          >
            <Link
              to="/"
              className="hover:text-[#172347] inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[#F26A21] dark:text-amber-300 font-bold">About Us</span>
          </nav>

          <div className="max-w-3xl mx-auto text-center space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF9E6] dark:bg-emerald-950 border border-[#F8B91E] text-xs font-extrabold uppercase tracking-wider text-[#9A6B00] dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ACADEMY_CONFIG.tagline}</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#172347] dark:text-white leading-tight">
              {ACADEMY_CONFIG.posterMottos[0]}
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-emerald-100/85 leading-relaxed">
              <strong>{ACADEMY_CONFIG.names.primary}</strong> (formerly featured on posters as{' '}
              <em>{ACADEMY_CONFIG.names.legacyPoster}</em> · Instagram:{' '}
              <em>{ACADEMY_CONFIG.names.instagramDisplay}</em>) builds strong foundations in
              math, memory skills, and reading fluency for learners ages 6–15 — alongside
              certified Teacher Training for adults.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#2E7D32] dark:text-emerald-300">
              <Trees className="w-4 h-4" aria-hidden="true" />
              <span>Our Root Emblem Story</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172347] dark:text-white">
              {ACADEMY_CONFIG.logoStory.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-emerald-100/85 leading-relaxed">
              {ACADEMY_CONFIG.logoStory.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {ACADEMY_CONFIG.logoStory.symbols.map((sym) => (
                <div
                  key={sym.name}
                  className="p-4 rounded-2xl bg-white dark:bg-[#071e15] border-2 border-slate-200 dark:border-emerald-900 space-y-1"
                >
                  <p className="font-display font-bold text-[#172347] dark:text-amber-300 text-base">
                    {sym.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                    {sym.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#071e15] border-2 border-[#F8B91E] p-6 sm:p-8 text-center space-y-5 shadow-sm">
            <img
              src="/assets/d2_logo_icon.png"
              alt="D2 Learning Root Academy Emblem — Tree, Book, Abacus and Cube"
              className="w-36 h-36 mx-auto object-contain"
            />
            <ChalkEquation
              equation="Learn · Explore · Grow · Achieve"
              caption={ACADEMY_CONFIG.posterMottos[1]}
            />
          </div>
        </div>

        <NumberLineDivider label="Our learning focus" />

        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#F26A21] dark:text-amber-300">
              Our Learning Focus
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172347] dark:text-white">
              Four Pillars Every Class Nurtures
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ACADEMY_CONFIG.learningFocus.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-3xl bg-white dark:bg-[#071e15] border-2 border-slate-200 dark:border-emerald-900 p-6 space-y-3"
                style={{ borderTopColor: pillar.accent, borderTopWidth: 5 }}
              >
                <h3 className="font-display text-xl font-extrabold text-[#172347] dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-3xl bg-[#FFF9E6] dark:bg-[#092117] border-2 border-[#F8B91E] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#9A6B00] dark:text-amber-300">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>How Classes Work</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#172347] dark:text-white">
              Online &amp; Offline · English &amp; Tamil
            </h2>
            <ul className="space-y-3 text-sm text-[#172347] dark:text-emerald-100">
              {ACADEMY_CONFIG.deliveryHighlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 font-semibold">
                  <CheckCircle2
                    className="w-4 h-4 text-[#5A9E3B] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-600 dark:text-emerald-200/80 leading-relaxed pt-1">
              From local students attending offline batches to diaspora learners joining live
              online sessions from abroad (including the USA), every child progresses at an
              encouraging pace.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#071e15] border-2 border-slate-200 dark:border-emerald-900 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#6B33D6] dark:text-purple-300">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Bilingual Literacy Support</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#172347] dark:text-white">
              English, Tamil &amp; Hindi Foundations
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#082419] border border-slate-200 dark:border-emerald-900">
                <p className="text-xs font-bold text-[#F26A21] dark:text-amber-300 mb-1">
                  {ACADEMY_CONFIG.multilingualSamples.tamilLabel}
                </p>
                <p
                  className="font-tamil text-base font-bold text-[#172347] dark:text-white"
                  lang="ta"
                >
                  {ACADEMY_CONFIG.multilingualSamples.tamilSample}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#082419] border border-slate-200 dark:border-emerald-900">
                <p className="text-xs font-bold text-[#3AA6F0] dark:text-sky-300 mb-1">
                  {ACADEMY_CONFIG.multilingualSamples.hindiLabel}
                </p>
                <p
                  className="font-devanagari text-base font-bold text-[#172347] dark:text-white"
                  lang="hi"
                >
                  {ACADEMY_CONFIG.multilingualSamples.hindiSample}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-[#172347] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b-4 border-[#F8B91E]">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#F8B91E]">
              Faculty &amp; Coaching
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Led by Experienced Abacus &amp; Phonics Educators
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              {/* TODO: Owner can expand individual faculty bios & photos here once confirmed */}
              Personal attention in small batches, gentle guidance in English and Tamil, and
              parent-friendly updates after classes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button
              type="button"
              onClick={() => openCounseling('Free Trial Class')}
              className="bg-[#F8B91E] hover:bg-[#e5a610] text-[#172347] font-extrabold rounded-2xl px-6 py-3"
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
          </div>
        </div>
      </section>
    </div>
  );
};
