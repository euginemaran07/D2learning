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
  ExternalLink,
  Globe,
  GraduationCap,
  Instagram,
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
import {
  ACADEMY_CONFIG,
  buildAcademyWhatsAppLink,
  getCourseCatalogMeta,
} from '../config/academy';
import { GALLERY_POSTERS } from '../config/gallery';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { MathCourseCard } from '../components/MathCourseCard';
import { ChalkEquation, NumberLineDivider } from '../components/MathMotifs';
import { MathPlayground } from '../components/MathPlayground';
import { PageMeta } from '../components/PageMeta';
import { CourseVisualSvg } from '../components/posters/CourseVisualSvg';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { HeroAbacusStage } from '../features/three/HeroAbacusStage';

type CourseTab = 'All' | 'Math' | 'Languages' | 'Brain Games';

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
  const [activeTab, setActiveTab] = useState<CourseTab>('All');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-ages');

  const { data: coursesRes, isLoading: coursesLoading } = useQuery({
    queryKey: ['courses', 'kids-home'],
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>('/courses?audience=students&limit=50'),
  });

  const kidsCourses = useMemo(() => coursesRes?.data ?? [], [coursesRes]);

  const filteredCourses = useMemo(() => {
    if (activeTab === 'All') return kidsCourses;
    return kidsCourses.filter((c) => {
      const meta = getCourseCatalogMeta(c.slug);
      if (activeTab === 'Languages') return meta.group === 'Language';
      return meta.group === activeTab;
    });
  }, [kidsCourses, activeTab]);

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
      <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 math-grid-bg border-b border-amber-200/80 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 bg-[#FFF9E6] dark:bg-amber-950/60 text-[#9A6B00] dark:text-amber-300 border border-[#F8B91E] px-3.5 py-1.5 rounded-full text-xs font-extrabold">
                <Calculator className="w-4 h-4 text-[#F26A21]" aria-hidden="true" />
                <span>{ACADEMY_CONFIG.publicCopy.heroEyebrow}</span>
              </div>

              <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] font-extrabold text-[#172347] dark:text-white tracking-tight">
                Learn the easy way. <span className="text-[#F26A21]">Fear no math.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-700 dark:text-emerald-100/85 leading-relaxed max-w-xl">
                <strong className="text-[#172347] dark:text-[#F8B91E]">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-800 text-xs font-bold text-[#172347] dark:text-emerald-100 shadow-2xs"
                  >
                    <Check
                      className="w-3.5 h-3.5 text-[#5A9E3B] stroke-[3]"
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
                  className="inline-flex items-center justify-center gap-2 min-h-12 bg-[#2E7D32] hover:bg-[#236327] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{ACADEMY_CONFIG.publicCopy.demoCtaLabel}</span>
                </a>
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center gap-2 min-h-12 bg-[#172347] hover:bg-[#223466] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-md transition-colors"
                >
                  <span>{ACADEMY_CONFIG.publicCopy.exploreCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="pt-1">
                <ChalkEquation
                  equation="2 + 2 = 4 · 34 × 11 = 374"
                  caption="Finger Math & Vedic Mental Speed"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroAbacusStage />
            </div>
          </div>
        </div>
      </section>

      {/* 2. COURSE TICKER MARQUEE */}
      <section
        aria-label="Course Highlights"
        className="bg-[#172347] text-white py-3.5 border-b-4 border-[#F8B91E] overflow-hidden marquee-wrap"
      >
        <div className="marquee-track items-center gap-6">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold whitespace-nowrap text-slate-100"
            >
              <span className="w-2 h-2 rounded-full bg-[#F8B91E]" aria-hidden="true" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </section>

      {/* 3. OUR COURSES (Grouped Tabs + Colored Cards) */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F26A21]">
                Courses for Kids (Ages 6–15)
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172347] dark:text-white">
                Explore Our Math, Language &amp; Brain Game Tracks
              </h2>
              <p className="text-sm text-slate-600 dark:text-emerald-100/80 max-w-2xl">
                Small group batches and 1-on-1 training in English &amp; Tamil — including
                Finger Math workshops (₹500/month) and Rubik&apos;s Cube sessions.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Course Categories"
            >
              {(['All', 'Math', 'Languages', 'Brain Games'] as CourseTab[]).map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab)}
                    className={`min-h-11 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#172347] text-[#F8B91E] shadow-xs'
                        : 'bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 text-[#172347] dark:text-emerald-100 hover:border-[#F8B91E]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {coursesLoading ? (
            <CardGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <MathCourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      <NumberLineDivider label="Number line divider before Math Playground" />

      {/* 4. MATH PLAYGROUND */}
      <MathPlayground />

      {/* 5. WHY D2 / OUR LEARNING FOCUS */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#5A9E3B]">
              Our Learning Focus
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172347] dark:text-white">
              {ACADEMY_CONFIG.posterMottos[1]}
            </h2>
            <p className="text-sm text-slate-600 dark:text-emerald-100/80">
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
                  className="rounded-3xl bg-white dark:bg-[#071e15] border-2 p-6 shadow-sm space-y-3"
                  style={{ borderColor: item.accent }}
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-[#172347]"
                    style={{ backgroundColor: `${item.accent}28` }}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#172347] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Delivery Highlights & Multilingual Script Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-3xl bg-[#F1F4FA] dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 sm:p-8">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#172347] dark:text-amber-300">
                <Globe className="w-4 h-4 text-[#3AA6F0]" aria-hidden="true" />
                <span>Flexible Delivery · India &amp; Abroad (USA)</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172347] dark:text-white">
                English &amp; Tamil Instruction · Online &amp; Offline
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-semibold text-slate-700 dark:text-emerald-100">
                {ACADEMY_CONFIG.deliveryHighlights.map((hl) => (
                  <li key={hl} className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#F26A21] shrink-0" aria-hidden="true" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white dark:bg-[#082419] border border-[#6B33D6]/40 p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#6B33D6] dark:text-purple-300">
                  {ACADEMY_CONFIG.multilingualSamples.tamilLabel}
                </p>
                <p
                  lang="ta"
                  className="text-sm font-bold text-[#172347] dark:text-white leading-relaxed"
                >
                  {ACADEMY_CONFIG.multilingualSamples.tamilSample}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#082419] border border-[#F8B91E]/60 p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#B84307] dark:text-amber-300">
                  {ACADEMY_CONFIG.multilingualSamples.hindiLabel}
                </p>
                <p
                  lang="hi"
                  className="text-sm font-bold text-[#172347] dark:text-white leading-relaxed"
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
            <div className="rounded-3xl bg-gradient-to-r from-[#FFF9E6] via-[#FFF3EC] to-[#EEF8FF] dark:from-[#082419] dark:to-[#071e15] border-2 border-[#F8B91E] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#F8B91E] text-[#172347] flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#B84307] dark:text-amber-300">
                    Latest Academy Notice
                  </p>
                  {announcementBannerText && (
                    <p className="font-display text-lg font-bold text-[#172347] dark:text-white">
                      {announcementBannerText}
                    </p>
                  )}
                  {visibleAnnouncements.slice(0, 2).map((ann) => (
                    <p
                      key={ann.id}
                      className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/85"
                    >
                      <strong>{ann.title}:</strong> {ann.body}
                    </p>
                  ))}
                </div>
              </div>
              <Link
                to="/contact"
                className="shrink-0 min-h-11 px-5 py-2.5 rounded-xl bg-[#172347] hover:bg-[#223466] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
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
          <div className="rounded-3xl border-2 border-[#172347] dark:border-emerald-800 bg-white dark:bg-[#071e15] p-6 sm:p-10 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EC] dark:bg-orange-950/60 text-[#B84307] dark:text-orange-300 text-xs font-extrabold uppercase tracking-wider">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>For Adults · Online &amp; Offline · Certificate Provided</span>
              </span>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172347] dark:text-white">
                {ACADEMY_CONFIG.teacherTraining.headline}
              </h2>

              <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                {ACADEMY_CONFIG.teacherTraining.subheadline}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                  Who Can Join
                </p>
                <div className="flex flex-wrap gap-2">
                  {ACADEMY_CONFIG.teacherTraining.whoCanJoin.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-1 rounded-full bg-[#F1F4FA] dark:bg-[#082419] text-[#172347] dark:text-emerald-100 text-xs font-bold"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/teacher-training"
                  className="min-h-11 px-5 py-2.5 rounded-xl bg-[#172347] hover:bg-[#223466] dark:bg-emerald-600 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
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
                  className="min-h-11 px-5 py-2.5 rounded-xl bg-[#F26A21] hover:bg-[#d85814] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enquire</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACADEMY_CONFIG.teacherTraining.courses.map((title) => (
                <div
                  key={title}
                  className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#082419] border border-slate-200 dark:border-emerald-900 flex items-center gap-2 text-xs font-bold text-[#172347] dark:text-emerald-100"
                >
                  <Check className="w-4 h-4 text-[#5A9E3B] shrink-0" aria-hidden="true" />
                  <span>{title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FROM OUR INSTAGRAM / CURATED POSTERS */}
      <section className="py-14 sm:py-16 bg-[#FFF9E6]/60 dark:bg-[#051810] border-y border-amber-200/70 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#F26A21]">
                From Our Posters &amp; Instagram
              </p>
              <h2 className="font-display text-3xl font-bold text-[#172347] dark:text-white">
                {ACADEMY_CONFIG.names.instagramDisplay}
              </h2>
              <p className="text-sm text-slate-600 dark:text-emerald-100/80">
                Poster highlights and batch updates shared at{' '}
                <strong>{ACADEMY_CONFIG.contact.instagramHandle}</strong>.
              </p>
            </div>
            <a
              href={ACADEMY_CONFIG.contact.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-11 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26A21] to-[#6B33D6] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
              <span>Follow {ACADEMY_CONFIG.contact.instagramHandle}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GALLERY_POSTERS.map((poster) => (
              <a
                key={poster.id}
                href={poster.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="group rounded-3xl bg-white dark:bg-[#071e15] border-2 p-4 space-y-3 shadow-xs hover:shadow-lg transition-all"
                style={{ borderColor: poster.accentHex }}
              >
                {poster.imageUrl ? (
                  <img
                    src={poster.imageUrl}
                    alt={poster.title}
                    loading="lazy"
                    className="w-full h-44 object-cover rounded-2xl"
                  />
                ) : (
                  <CourseVisualSvg
                    kind={poster.visual}
                    accentHex={poster.accentHex}
                    className="rounded-2xl"
                  />
                )}
                <div className="space-y-1 px-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                    {poster.tag}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#172347] dark:text-white group-hover:underline">
                    {poster.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                    {poster.caption}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS (Hidden until real owner-supplied entries exist) */}
      {ACADEMY_CONFIG.testimonials.length > 0 && (
        <section className="py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#172347] dark:text-white text-center">
              Parent &amp; Educator Feedback
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ACADEMY_CONFIG.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-3 shadow-xs"
                >
                  <p className="text-sm text-slate-700 dark:text-emerald-100 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs font-bold text-[#172347] dark:text-amber-300">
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
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#3AA6F0]">
              Parents &amp; Educators FAQ
            </p>
            <h2 className="font-display text-3xl font-bold text-[#172347] dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {ACADEMY_CONFIG.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-5 py-4 min-h-12 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#172347] dark:text-white hover:bg-amber-50/40 dark:hover:bg-emerald-950/40 transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#F26A21] shrink-0" aria-hidden="true" />
                    ) : (
                      <Plus
                        className="w-4 h-4 text-[#172347] dark:text-amber-300 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed border-t border-slate-100 dark:border-emerald-900 pt-3">
                      {faq.answer}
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
