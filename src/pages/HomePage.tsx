import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calculator,
  Check,
  Globe,
  GraduationCap,
  Megaphone,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CourseDTO, PaginatedResponse } from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { KidsCoursesCatalog } from '../components/KidsCoursesCatalog';
import { HeroRoamingShapes } from '../components/HeroRoamingShapes';
import { HeroAbacus } from '../components/home/HeroAbacus';
import { PageMeta } from '../components/PageMeta';

const TICKER_ITEMS = [
  'Abacus Mastery',
  'Vedic Maths',
  'Finger Math',
  "Rubik's Cube & Pyraminx",
  'US Curriculum Math',
  'Jolly Phonics',
  'Jolly Grammar',
  'Handwriting',
  'Tamil Phonics',
  'Hindi Phonics & Basic Hindi',
  'Pracharexam Preparation',
  'Kids Summer Camp',
];

const FOCUS_ICONS = [Brain, BookOpen, Sparkles, GraduationCap];

export const HomePage: React.FC = () => {
  const { openCounseling, settings, publicAnnouncements } =
    useOutletContext<PublicOutletContext>();
  const navigate = useNavigate();
  const [openFaqId, setOpenFaqId] = useState<string>('faq-ages');

  const { data: coursesRes, isLoading: coursesLoading } = useQuery({
    queryKey: ['courses', 'kids-home'],
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>('/courses?audience=students&limit=50'),
  });

  const kidsCourses = useMemo(() => coursesRes?.data ?? [], [coursesRes]);

  const announcementBannerText = settings?.nextCohortLabel?.trim() || '';
  const visibleAnnouncements = publicAnnouncements ?? [];
  const hasAnnouncements = Boolean(announcementBannerText) || visibleAnnouncements.length > 0;

  return (
    <div className="relative overflow-x-clip">
      <PageMeta
        title="D2 Learning Root Academy — Abacus, Vedic Maths, Phonics & Brain Games"
        description="Learn · Explore · Grow · Achieve with D2 Learning Root Academy. Online and offline Abacus, Vedic Maths, Finger Math, Rubik's Cube, Jolly Phonics, Tamil & Hindi classes for ages 6–15 and adult Teacher Training."
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-10 sm:pt-14 sm:pb-16 math-grid-bg border-b border-[var(--border-subtle)]">
        <HeroRoamingShapes />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-default)] px-3.5 py-1.5 rounded-full text-xs font-extrabold">
                <Calculator
                  className="w-4 h-4 text-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
                <span>{ACADEMY_CONFIG.publicCopy.heroEyebrow}</span>
              </div>

              <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] font-extrabold text-[var(--text-primary)] tracking-tight">
                Learn the easy way.{' '}
                <span className="text-[var(--accent-secondary)]">Fear no math.</span>
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed max-w-xl">
                <strong className="text-[var(--text-primary)]">
                  {ACADEMY_CONFIG.tagline}
                </strong>{' '}
                — joyful Abacus, Vedic Maths, Finger Math, Rubik&apos;s Cube, US Curriculum
                Math, Jolly Phonics, Tamil, and Hindi classes taught in English &amp; Tamil.
              </p>

              {/* Delivery Badges */}
              <div className="flex flex-wrap gap-2">
                {[
                  'Online & Offline',
                  'Group & One-on-One',
                  'English & Tamil',
                  'Ages 6–15',
                  'Certificates Provided',
                ].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-card)]"
                  >
                    <Check
                      className="w-3.5 h-3.5 text-[var(--accent-secondary)] stroke-[3]"
                      aria-hidden="true"
                    />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={buildAcademyWhatsAppLink(
                    'Hello D2 Learning Root Academy! I would like to book a free demo class.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-12 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-[var(--shadow-card)] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{ACADEMY_CONFIG.publicCopy.demoCtaLabel}</span>
                </a>
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center gap-2 min-h-12 bg-[var(--surface-card)] hover:bg-[var(--surface-tint)] text-[var(--text-primary)] border border-[var(--border-default)] px-6 py-3 rounded-xl text-sm font-bold shadow-[var(--shadow-card)] transition-colors"
                >
                  <span>{ACADEMY_CONFIG.publicCopy.exploreCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0 w-full flex items-center justify-center py-2 lg:py-14">
              <div className="w-full max-w-[320px] sm:max-w-[390px] lg:max-w-[440px]">
                <HeroAbacus />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COURSE TICKER MARQUEE */}
      <section
        aria-label="Course Highlights"
        className="bg-[var(--surface-dark)] text-[var(--text-on-dark)] py-3.5 border-b-4 border-[var(--accent-highlight)] overflow-hidden marquee-wrap"
      >
        <div className="marquee-track items-center gap-6">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold whitespace-nowrap text-[var(--text-on-dark)]"
            >
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent-highlight)]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </section>

      {/* 3. COURSES FOR KIDS (Grouped, calm single-palette cards) */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              Courses for Kids (Ages 6–15)
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Math, Language &amp; Brain Game Courses
            </h2>
            <p className="text-sm text-[var(--text-muted)] max-w-2xl">
              Online &amp; offline · Group &amp; one-on-one · English &amp; Tamil
            </p>
          </div>

          <KidsCoursesCatalog courses={kidsCourses} isLoading={coursesLoading} />
        </div>
      </section>

      {/* 4. WHY D2 / OUR LEARNING FOCUS */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              Our Learning Focus
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              {ACADEMY_CONFIG.posterMottos[1]}
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Four core pillars woven into every math, phonics, handwriting, and brain-game
              class.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ACADEMY_CONFIG.learningFocus.map((item, idx) => {
              const Icon = FOCUS_ICONS[idx] ?? Sparkles;
              return (
                <div
                  key={item.id}
                  className="rounded-3xl bg-[var(--surface-card)] border-2 border-[var(--border-default)] p-6 shadow-[var(--shadow-card)] space-y-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)]">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Delivery Highlights & Multilingual Script Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-3xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
                <Globe className="w-4 h-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Flexible Delivery · India &amp; Abroad (USA)</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                English &amp; Tamil Instruction · Online &amp; Offline
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-semibold text-[var(--text-body)]">
                {ACADEMY_CONFIG.deliveryHighlights.map((hl) => (
                  <li key={hl} className="flex items-center gap-2">
                    <Award
                      className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold text-[var(--accent-secondary)]">
                  {ACADEMY_CONFIG.multilingualSamples.tamilLabel}
                </p>
                <p
                  lang="ta"
                  className="text-sm font-bold text-[var(--text-primary)] leading-relaxed"
                >
                  {ACADEMY_CONFIG.multilingualSamples.tamilSample}
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold text-[var(--accent-secondary)]">
                  {ACADEMY_CONFIG.multilingualSamples.hindiLabel}
                </p>
                <p
                  lang="hi"
                  className="text-sm font-bold text-[var(--text-primary)] leading-relaxed"
                >
                  {ACADEMY_CONFIG.multilingualSamples.hindiSample}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ADMIN-EDITABLE ANNOUNCEMENTS BANNER (hidden when empty) */}
      {hasAnnouncements && (
        <section aria-label="Academy Announcements" className="py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="rounded-3xl bg-[var(--surface-tint)] border-2 border-[var(--border-strong)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[var(--shadow-card)]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                    Latest Academy Notice
                  </p>
                  {announcementBannerText && (
                    <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {announcementBannerText}
                    </p>
                  )}
                  {visibleAnnouncements.slice(0, 2).map((ann) => (
                    <p key={ann.id} className="text-xs sm:text-sm text-[var(--text-body)]">
                      <strong>{ann.title}:</strong> {ann.body}
                    </p>
                  ))}
                </div>
              </div>
              <Link
                to="/contact"
                className="shrink-0 min-h-11 px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Join Ongoing Session</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 7. TEACHER TRAINING TEASER */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--surface-card)] p-6 sm:p-10 shadow-[var(--shadow-elevated)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-[var(--accent-primary)] text-xs font-extrabold uppercase tracking-wider">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>For Adults · Online &amp; Offline · Certificate Provided</span>
              </span>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {ACADEMY_CONFIG.teacherTraining.headline}
              </h2>

              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {ACADEMY_CONFIG.teacherTraining.subheadline}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  Who Can Join
                </p>
                <div className="flex flex-wrap gap-2">
                  {ACADEMY_CONFIG.teacherTraining.whoCanJoin.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/teacher-training"
                  className="min-h-11 px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Explore All 9 Programs</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildAcademyWhatsAppLink(
                    'Hello! I would like to enquire about Adult Teacher Training certification.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 px-5 py-2.5 rounded-xl bg-[var(--surface-tint)] hover:bg-[var(--surface-tint-hover)] text-[var(--text-primary)] border border-[var(--border-default)] text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle
                    className="w-4 h-4 text-[var(--accent-secondary)]"
                    aria-hidden="true"
                  />
                  <span>Enquire</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACADEMY_CONFIG.teacherTraining.courses.map((title) => (
                <div
                  key={title}
                  className="p-3 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]"
                >
                  <Check
                    className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS (Hidden until real owner-supplied entries exist) */}
      {ACADEMY_CONFIG.testimonials.length > 0 && (
        <section className="py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
            <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] text-center">
              Parent &amp; Educator Feedback
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ACADEMY_CONFIG.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 space-y-3 shadow-[var(--shadow-card)]"
                >
                  <p className="text-sm text-[var(--text-body)] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs font-bold text-[var(--accent-primary)]">
                    {t.author} · {t.role}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FAQ SECTION */}
      <section className="py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              Parents &amp; Educators FAQ
            </p>
            <h2 className="font-display text-3xl font-bold text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {ACADEMY_CONFIG.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const answerText =
                faq.id === 'faq-fees'
                  ? 'Fees vary by course, format (group vs. one-on-one), and level. Please message us on WhatsApp at 94860 92626 for current batch details.'
                  : faq.answer;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-5 py-4 min-h-12 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[var(--text-primary)] hover:bg-[var(--surface-tint)] transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <Minus
                        className="w-4 h-4 text-[var(--accent-secondary)] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus
                        className="w-4 h-4 text-[var(--text-primary)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-subtle)] pt-3">
                      {answerText}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. CTA BAND */}
      <AdvisoryBanner
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => navigate('/contact')}
      />
    </div>
  );
};
