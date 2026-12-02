import React, { useMemo, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Clock,
  Headset,
  Home,
  LayoutGrid,
  List,
  PlayCircle,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import type {
  CourseCategory,
  CourseDTO,
  PaginatedResponse,
  SkillLevel,
} from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { formatInr } from '../lib/format';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { CardGridSkeleton } from '../components/ui/Skeleton';

const ALL_CATEGORIES: CourseCategory[] = [
  'Programming & Dev',
  'Data Science & AI',
  'Electronics & IoT',
  'Academic Foundation',
  'Skill & Career Dev',
];

const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

export const CoursesPage: React.FC = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') as CourseCategory | null;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CourseCategory[]>(
    initialCat && ALL_CATEGORIES.includes(initialCat) ? [initialCat] : ALL_CATEGORIES
  );
  const [selectedLevels, setSelectedLevels] = useState<SkillLevel[]>(SKILL_LEVELS);
  const [duration, setDuration] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(4.0);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'newest' | 'price-asc'>(
    'popular'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '6');
    params.set('sort', sortBy);
    params.set('minRating', String(minRating));
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategories.length > 0 && selectedCategories.length < ALL_CATEGORIES.length) {
      params.set('category', selectedCategories.join(','));
    }
    if (selectedLevels.length > 0 && selectedLevels.length < SKILL_LEVELS.length) {
      params.set('level', selectedLevels.join(','));
    }
    if (duration !== 'all') {
      params.set('durationBucket', duration);
    }
    return params.toString();
  }, [page, sortBy, minRating, searchQuery, selectedCategories, selectedLevels, duration]);

  const { data: coursesRes, isLoading } = useQuery({
    queryKey: ['courses', queryString],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>(`/courses?${queryString}`),
  });

  const courses = coursesRes?.data ?? [];
  const meta = coursesRes?.meta ?? { page: 1, limit: 6, total: 0, totalPages: 1 };

  const toggleCategory = (cat: CourseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setPage(1);
    setSearchParams({});
  };

  const toggleLevel = (lvl: SkillLevel) => {
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((l) => l !== lvl) : [...prev, lvl]
    );
    setPage(1);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategories(ALL_CATEGORIES);
    setSelectedLevels(SKILL_LEVELS);
    setDuration('all');
    setMinRating(4.0);
    setSortBy('popular');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageMeta
        title="Courses Catalog"
        description="Browse D2 Learning Root Academy courses across Full-Stack Software, AI & Data Science, Embedded IoT, STEM, and Career Placement."
      />

      <section className="relative bg-gradient-to-r from-[#0a3826] via-[#0d4530] to-[#0a3826] text-white overflow-hidden py-9 border-b border-emerald-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-emerald-200/90 mb-2.5"
            >
              <Link
                to="/"
                className="hover:text-white inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <span>/</span>
              <span className="text-amber-300 font-semibold">Courses</span>
            </nav>

            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white mb-2.5">
              Explore Our <span className="text-amber-300">Courses</span>
            </h1>

            <p className="text-sm md:text-base text-emerald-100/90 leading-relaxed">
              Practical, mentor-backed cohorts designed by senior engineers in software, AI,
              hardware, and core STEM.
            </p>
          </div>

          <div className="relative shrink-0 w-full max-w-xs md:w-80">
            <div className="relative bg-white dark:bg-[#071e15] rounded-2xl p-2 shadow-xl overflow-hidden">
              <ResilientImage
                src="/media/course_fullstack_ai"
                alt="D2 Learning Root Academy Course Universe"
                priority
                sizes="320px"
                className="w-full h-40 object-cover rounded-xl"
              />
              <div className="mt-2 px-2 py-1 flex items-center justify-between text-slate-800 dark:text-emerald-100 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#ea580c]" />
                  Certified Credentials
                </span>
                <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-bold">
                  100% Practical
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 w-full flex-1">
        <div className="mb-4 lg:hidden flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex items-center gap-2 min-h-11 px-4 py-2.5 rounded-xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-800 text-sm font-bold text-slate-900 dark:text-white shadow-xs"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#05623e] dark:text-emerald-400" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters & Categories'}</span>
          </button>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-11 px-3 text-xs font-semibold text-[#c2410c] dark:text-orange-300 hover:underline"
          >
            Reset All
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8 items-start">
          {/* Sidebar Filters */}
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            } lg:col-span-1 bg-white dark:bg-[#071e15] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-emerald-900 shadow-xs lg:sticky lg:top-24`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-emerald-900 mb-5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#05623e] dark:text-emerald-400" />
                <h2 className="font-bold text-slate-900 dark:text-white text-base">
                  Filter Courses
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-11 sm:min-h-0 px-2 text-xs font-semibold text-[#c2410c] dark:text-orange-300 hover:underline"
              >
                Reset All
              </button>
            </div>

            <div className="mb-6">
              <label
                htmlFor="sidebar-course-search"
                className="block text-xs font-bold text-slate-700 dark:text-emerald-200 mb-2"
              >
                Search Keywords
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="sidebar-course-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Python, Arduino..."
                  className="w-full min-h-11 bg-slate-50 dark:bg-[#051a11] border border-slate-200 dark:border-emerald-800 rounded-xl pl-10 pr-3 py-2 text-base md:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#05623e]"
                />
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xs font-bold text-slate-700 dark:text-emerald-200 mb-2">
                Categories
              </h3>
              <div className="space-y-1">
                {ALL_CATEGORIES.map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-2.5 min-h-11 sm:min-h-9 px-2 py-1.5 rounded-xl hover:bg-emerald-50/70 dark:hover:bg-emerald-900/30 cursor-pointer text-sm sm:text-xs font-medium text-slate-700 dark:text-emerald-100"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 rounded accent-[#05623e] shrink-0"
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-6 pt-5 border-t border-slate-100 dark:border-emerald-900">
              <h3 className="text-xs font-bold text-slate-700 dark:text-emerald-200 mb-2">
                Skill Level
              </h3>
              <div className="space-y-1">
                {SKILL_LEVELS.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2.5 min-h-11 sm:min-h-8 px-1 text-sm sm:text-xs text-slate-700 dark:text-emerald-100 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLevels.includes(lvl)}
                      onChange={() => toggleLevel(lvl)}
                      className="w-4 h-4 rounded accent-[#05623e] shrink-0"
                    />
                    <span>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-6 pt-5 border-t border-slate-100 dark:border-emerald-900">
              <h3 className="text-xs font-bold text-slate-700 dark:text-emerald-200 mb-3">
                Duration
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'all', label: 'All Lengths' },
                  { id: '1-4 Weeks', label: '1-4 Weeks' },
                  { id: '1-3 Months', label: '1-3 Months' },
                  { id: '3+ Months', label: '3+ Months' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDuration(item.id);
                      setPage(1);
                    }}
                    className={`min-h-11 sm:min-h-9 py-2 px-2.5 rounded-xl border text-center transition-colors ${
                      duration === item.id
                        ? 'border-[#05623e] bg-[#eaf5ee] dark:bg-emerald-900 text-[#0a3826] dark:text-white font-semibold'
                        : 'border-slate-200 dark:border-emerald-800 text-slate-600 dark:text-emerald-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-emerald-900">
              <h3 className="text-xs font-bold text-slate-700 dark:text-emerald-200 mb-2">
                Minimum Rating
              </h3>
              <div className="space-y-1">
                {[4.9, 4.5, 4.0].map((val) => (
                  <label
                    key={val}
                    className="flex items-center gap-2.5 min-h-11 sm:min-h-8 text-sm sm:text-xs cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="rating_filter"
                      checked={minRating === val}
                      onChange={() => {
                        setMinRating(val);
                        setPage(1);
                      }}
                      className="w-4 h-4 accent-[#c2410c]"
                    />
                    <span className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-emerald-100 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {val.toFixed(1)} &amp; up
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-7 p-4 rounded-xl bg-emerald-50/70 dark:bg-[#051a11] border border-emerald-200 dark:border-emerald-900 text-center">
              <div className="w-9 h-9 mx-auto rounded-full bg-[#063a23] text-white flex items-center justify-center mb-2">
                <Headset className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#0a3826] dark:text-white">
                Unsure which course?
              </h3>
              <p className="text-sm text-slate-600 dark:text-emerald-200/75 mt-1 mb-3">
                Speak with our academic counselors for a tailored roadmap.
              </p>
              <button
                type="button"
                onClick={() => openCounseling()}
                className="w-full min-h-11 py-2.5 px-3 rounded-lg bg-[#0a3826] hover:bg-[#06261a] text-white text-sm font-bold transition-colors"
              >
                Book Free Counseling
              </button>
            </div>
          </aside>

          {/* Main List */}
          <section className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-[#071e15] rounded-2xl p-4 border border-slate-200/90 dark:border-emerald-900 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
              <div className="relative flex-1 md:max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  aria-label="Search courses"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by topic, skill, or mentor..."
                  className="w-full min-h-11 bg-slate-50 dark:bg-[#051a11] border border-slate-200 dark:border-emerald-800 rounded-xl pl-10 pr-4 py-2 text-base md:text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#05623e]"
                />
              </div>

              <div className="flex items-center justify-between md:justify-end flex-wrap gap-3">
                <select
                  aria-label="Sort courses"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="min-h-11 flex-1 sm:flex-initial bg-slate-50 dark:bg-[#051a11] border border-slate-200 dark:border-emerald-800 rounded-xl px-3 py-2 text-base md:text-sm font-semibold text-slate-700 dark:text-emerald-100"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                </select>

                <div className="flex items-center p-1 bg-slate-100 dark:bg-emerald-950 rounded-xl border border-slate-200 dark:border-emerald-800">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid View"
                    className={`w-11 h-11 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-emerald-800 text-[#05623e] dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-emerald-300'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List View"
                    className={`w-11 h-11 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-emerald-800 text-[#05623e] dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-emerald-300'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <CardGridSkeleton count={6} />
            ) : courses.length === 0 ? (
              <EmptyState
                title="No courses match your filters"
                description="Try widening your skill level or duration filters, or reset to view the full catalog."
                action={
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl bg-[#063a23] text-white text-xs font-bold"
                  >
                    Reset All Filters
                  </button>
                }
              />
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {courses.map((course) => (
                  <article
                    key={course.id}
                    className={`bg-white dark:bg-[#071e15] rounded-2xl border border-slate-200/90 dark:border-emerald-900 overflow-hidden shadow-xs hover:shadow-lg transition-all flex group ${
                      viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden bg-slate-100 dark:bg-emerald-950 shrink-0 ${
                        viewMode === 'list' ? 'sm:w-64 h-44 sm:h-auto' : 'h-44 w-full'
                      }`}
                    >
                      <ResilientImage
                        src={course.imageUrl}
                        alt={course.title}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs font-medium text-slate-500 dark:text-emerald-300/80 mb-1.5">
                        <span className="font-semibold text-[#05623e] dark:text-emerald-400">
                          {course.category}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span>{course.level}</span>
                      </div>

                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base leading-snug mb-1.5">
                        <Link to={`/courses/${course.slug}`} className="hover:underline">
                          {course.title}
                        </Link>
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-emerald-100/75 line-clamp-2 leading-relaxed mb-4">
                        {course.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-emerald-200 bg-slate-50 dark:bg-[#051a11] p-2.5 rounded-xl mb-4 font-medium tabular-nums">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#05623e] dark:text-emerald-400" />
                          {course.durationLabel}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <PlayCircle className="w-3.5 h-3.5 text-[#05623e] dark:text-emerald-400" />
                          {course.lessonsLabel}
                        </span>
                      </div>

                      <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                        <div className="tabular-nums">
                          {course.originalPriceInr && (
                            <span className="text-xs text-slate-600 dark:text-emerald-200/70 line-through block">
                              {formatInr(course.originalPriceInr)}
                            </span>
                          )}
                          <div className="text-base font-extrabold text-[#0a3826] dark:text-emerald-300">
                            {formatInr(course.priceInr, course.isFree)}
                          </div>
                        </div>

                        <Link
                          to={`/courses/${course.slug}`}
                          className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-9 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 hover:bg-[#063a23] dark:hover:bg-emerald-600 text-[#063a23] dark:text-emerald-200 hover:text-white font-bold text-xs transition-colors"
                        >
                          <span>View Course</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              visibleCount={courses.length}
              onPageChange={setPage}
              label="courses"
            />
          </section>
        </div>
      </div>

      <AdvisoryBanner
        title="Not sure which learning program fits your goals?"
        subtitle="Speak with an academic mentor to map your background to the right cohort and career timeline."
        secondaryLabel="Compare Programs"
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => {
          window.location.assign('/programs');
        }}
      />
    </div>
  );
};
