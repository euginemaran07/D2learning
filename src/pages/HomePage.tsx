import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { CourseDTO, HeroSlideDTO, PaginatedResponse } from '@shared/types/domain';
import { api } from '../lib/api';
import { CONTENT_CONFIG } from '../config/content';
import { PageMeta } from '../components/PageMeta';
import { ReferenceCourseCard } from '../components/ReferenceCourseCard';
import { ResilientImage } from '../components/ResilientImage';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import type { PublicOutletContext } from '../layouts/PublicLayout';

const FALLBACK_SLIDES: HeroSlideDTO[] = [
  {
    id: 'default-slide-1',
    pill: 'D2 LEARNING ROOT ACADEMY',
    title: 'Build Real Engineering Foundations with Live Mentors',
    subtitle:
      'Structured conceptual roots, live 1-on-1 & cohort sessions, guided projects, and secure study notes for students and working engineers.',
    imageUrl: '/media/hero_academy_workspace-1024w.webp',
    primaryLabel: 'Find a Course',
    primaryLink: '/courses/students',
    secondaryLabel: 'Portal Login',
    secondaryLink: '/login',
    sortOrder: 0,
    isActive: true,
    createdAt: '',
  },
];

export const HomePage: React.FC = () => {
  const outlet = useOutletContext<PublicOutletContext>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const { data: slidesRes } = useQuery({
    queryKey: ['hero-slides', 'public'],
    queryFn: () => api.get<{ data: HeroSlideDTO[] }>('/hero-slides'),
  });

  const { data: coursesRes, isLoading: coursesLoading } = useQuery({
    queryKey: ['courses', 'home'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=6&status=published'),
  });

  const slides =
    slidesRes?.data && slidesRes.data.length > 0 ? slidesRes.data : FALLBACK_SLIDES;
  const currentIndex = activeSlide % slides.length;
  const currentSlide = slides[currentIndex]!;
  const featuredCourses = coursesRes?.data ?? [];

  useEffect(() => {
    if (paused || slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveSlide((prev) => (prev + 1) % slides.length);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1226]">
      <PageMeta
        title={CONTENT_CONFIG.brandName}
        description="Structured courses, live mentor classrooms, secure study notes, and role portals for students, parents, teachers, and administrators."
      />

      {/* Screenshot 5: Full-width Hero Carousel with rounded bottom corners & floating white left card */}
      <section
        aria-label="Academy Highlights Carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') goPrev();
          if (e.key === 'ArrowRight') goNext();
        }}
        tabIndex={0}
        className="relative w-full overflow-hidden rounded-b-[2rem] sm:rounded-b-[3rem] bg-white dark:bg-[#0F1B3D] shadow-sm focus:outline-none"
      >
        <div className="relative min-h-[460px] sm:min-h-[540px] flex items-center">
          <ResilientImage
            src={currentSlide.imageUrl}
            alt={currentSlide.title}
            priority
            sizes="100vw"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/25 dark:from-[#0F1B3D]/95 dark:via-[#0F1B3D]/80 dark:to-[#0F1B3D]/35"
          />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-xl rounded-3xl bg-white/95 dark:bg-[#111c3a]/95 backdrop-blur-md border border-[#E8EDF3] dark:border-slate-700 p-6 sm:p-8 shadow-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F98B69]/15 text-[#F26B3A] text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{currentSlide.pill}</span>
              </span>

              <h1 className="text-2xl sm:text-4xl font-bold text-[#172347] dark:text-white leading-tight">
                {currentSlide.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentSlide.subtitle}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to={currentSlide.primaryLink}
                  className="min-h-11 px-6 py-3 rounded-xl bg-[#F26B3A] hover:bg-[#e15928] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>{currentSlide.primaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={currentSlide.secondaryLink}
                  className="min-h-11 px-6 py-3 rounded-xl border-2 border-[#172347] dark:border-slate-500 text-[#172347] dark:text-white hover:bg-[#172347] hover:text-white text-sm font-bold inline-flex items-center justify-center transition-colors"
                >
                  {currentSlide.secondaryLabel}
                </Link>
              </div>
            </div>
          </div>

          {slides.length > 1 && (
            <div className="absolute bottom-5 left-4 right-4 sm:left-8 sm:right-8 z-20 max-w-7xl mx-auto flex items-center justify-between">
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Slide selector"
              >
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                    aria-selected={idx === currentIndex}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === currentIndex
                        ? 'w-7 bg-[#F26B3A]'
                        : 'w-2.5 bg-[#172347]/25 dark:bg-white/30 hover:bg-[#172347]/50'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="w-10 h-10 rounded-full bg-white/95 dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 text-[#172347] dark:text-white shadow-md flex items-center justify-center hover:bg-[#FCD264] hover:text-[#172347] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="w-10 h-10 rounded-full bg-white/95 dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 text-[#172347] dark:text-white shadow-md flex items-center justify-center hover:bg-[#FCD264] hover:text-[#172347] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Screenshot 6: 3-column Colored-Border Course Cards Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#F26B3A]">
              Structured Programs
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172347] dark:text-white mt-1">
              Courses Designed for Lasting Foundations
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/courses/students"
              className="px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 text-[#172347] dark:text-slate-200 hover:border-[#F26B3A]"
            >
              {CONTENT_CONFIG.audienceStudentsLabel}
            </Link>
            <Link
              to="/courses/professionals"
              className="px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 text-[#172347] dark:text-slate-200 hover:border-[#F26B3A]"
            >
              {CONTENT_CONFIG.audienceProfessionalsLabel}
            </Link>
          </div>
        </div>

        {coursesLoading ? (
          <CardGridSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course, idx) => (
              <ReferenceCourseCard
                key={course.id}
                course={course}
                index={idx}
                onRegisterClick={(c) => outlet.openRegistration(c.id, c.levelCode)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Screenshot 7 Top: Full-width Coral CTA Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-[#F98B69] to-[#F26B3A] p-7 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Ready to start learning?</h2>
            <p className="text-sm sm:text-base text-white/90">
              Explore structured tracks for students and working professionals, book a free
              demo, or sign in to your dedicated portal.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/courses/students"
              className="min-h-11 px-6 py-3 rounded-xl bg-white text-[#F26B3A] hover:bg-slate-50 text-sm font-bold inline-flex items-center justify-center transition-colors shadow-sm"
            >
              Explore Curriculum
            </Link>
            <button
              type="button"
              onClick={() => outlet.openCounseling()}
              className="min-h-11 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-sm font-bold inline-flex items-center justify-center transition-colors"
            >
              Book Free Demo
            </button>
            <Link
              to="/login"
              className="min-h-11 px-6 py-3 rounded-xl bg-[#172347] hover:bg-[#0F1B3D] text-white text-sm font-bold inline-flex items-center justify-center transition-colors shadow-sm"
            >
              Portal Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
