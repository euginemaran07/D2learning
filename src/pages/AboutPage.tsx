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
    <div className="min-h-screen bg-transparent pb-20">
      <PageMeta
        title={`About Us | ${ACADEMY_CONFIG.names.primary}`}
        description="Learn the story behind D2 Learning Root Academy (D2 Tuition Center / Devaraj Dhana Lakshmi Tuition) — Learn, Explore, Grow, Achieve in math, brain games & languages."
      />

      <section className="pt-8 pb-12 math-grid-bg border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-semibold text-[var(--text-muted)] mb-6"
          >
            <Link
              to="/"
              className="hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[var(--accent-secondary)] font-bold">About Us</span>
          </nav>

          <div className="max-w-3xl mx-auto text-center space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ACADEMY_CONFIG.tagline}</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--text-primary)] leading-tight">
              {ACADEMY_CONFIG.posterMottos[0]}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed">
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
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              <Trees className="w-4 h-4" aria-hidden="true" />
              <span>Our Root Emblem Story</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {ACADEMY_CONFIG.logoStory.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
              {ACADEMY_CONFIG.logoStory.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {ACADEMY_CONFIG.logoStory.symbols.map((sym) => (
                <div
                  key={sym.name}
                  className="p-4 rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] space-y-1 shadow-[var(--shadow-card)]"
                >
                  <p className="font-display font-bold text-[var(--text-primary)] text-base">
                    {sym.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {sym.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-strong)] p-6 sm:p-8 text-center space-y-5 shadow-[var(--shadow-card)]">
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
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              Our Learning Focus
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              Four Pillars Every Class Nurtures
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ACADEMY_CONFIG.learningFocus.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] border-t-[5px] border-t-[var(--accent-primary)] p-6 space-y-3 shadow-[var(--shadow-card)]"
              >
                <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-3xl bg-[var(--surface-tint)] border-2 border-[var(--border-default)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>How Classes Work</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              Online &amp; Offline · English &amp; Tamil
            </h2>
            <ul className="space-y-3 text-sm text-[var(--text-primary)]">
              {ACADEMY_CONFIG.deliveryHighlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 font-semibold">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
              From local students attending offline batches to diaspora learners joining live
              online sessions from abroad (including the USA), every child progresses at an
              encouraging pace.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-subtle)] p-6 sm:p-7 space-y-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Bilingual Literacy Support</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              English, Tamil &amp; Hindi Foundations
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <p className="text-xs font-bold text-[var(--accent-secondary)] mb-1">
                  {ACADEMY_CONFIG.multilingualSamples.tamilLabel}
                </p>
                <p
                  className="font-tamil text-base font-bold text-[var(--text-primary)]"
                  lang="ta"
                >
                  {ACADEMY_CONFIG.multilingualSamples.tamilSample}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                <p className="text-xs font-bold text-[var(--accent-secondary)] mb-1">
                  {ACADEMY_CONFIG.multilingualSamples.hindiLabel}
                </p>
                <p
                  className="font-devanagari text-base font-bold text-[var(--text-primary)]"
                  lang="hi"
                >
                  {ACADEMY_CONFIG.multilingualSamples.hindiSample}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-[var(--surface-dark)] text-[var(--text-on-dark)] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b-4 border-[var(--accent-highlight)] shadow-[var(--shadow-elevated)]">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-on-dark-muted)]">
              Faculty &amp; Coaching
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Led by Experienced Abacus &amp; Phonics Educators
            </h2>
            <p className="text-sm text-[var(--text-on-dark-muted)] leading-relaxed">
              {/* TODO: Owner can expand individual faculty bios & photos here once confirmed */}
              Personal attention in small batches, gentle guidance in English and Tamil, and
              parent-friendly updates after classes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button
              type="button"
              onClick={() => openCounseling('Free Trial Class')}
              className="bg-white hover:bg-[var(--green-50)] text-[var(--green-900)] font-extrabold rounded-2xl px-6 py-3"
            >
              Book a Free Demo
            </Button>
            <a
              href={buildAcademyWhatsAppLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-extrabold transition-colors"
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
