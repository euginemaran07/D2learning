import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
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
import { COURSES_DATA, IMAGES } from '../data/academyData';
import {
  CourseCategory,
  CourseItem,
  DurationBucket,
  PageRoute,
  SkillLevel,
} from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { triggerTextDownload } from '../components/Modals';
import { ResilientImage } from '../components/ResilientImage';

interface CoursesPageProps {
  initialCategory?: CourseCategory | null;
  onNavigate: (page: PageRoute) => void;
  onSelectCourse: (course: CourseItem) => void;
  onBookCounseling: () => void;
  onShowToast: (msg: string) => void;
}

const ALL_CATEGORIES: { name: CourseCategory; short: string; count: number }[] = [
  { name: 'Programming & Dev', short: 'Programming & Dev', count: 28 },
  { name: 'Data Science & AI', short: 'Data Science & AI', count: 18 },
  { name: 'Electronics & IoT', short: 'Electronics & IoT', count: 14 },
  { name: 'Academic Foundation', short: 'Academic Foundation', count: 22 },
  { name: 'Skill & Career Dev', short: 'Skill & Career Dev', count: 20 },
];

const SKILL_LEVELS: { label: SkillLevel; count: number }[] = [
  { label: 'Beginner', count: 42 },
  { label: 'Intermediate', count: 38 },
  { label: 'Advanced', count: 22 },
];

const PAGE_SIZE = 6;

export const CoursesPage: React.FC<CoursesPageProps> = ({
  initialCategory,
  onNavigate,
  onSelectCourse,
  onBookCounseling,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CourseCategory[]>(
    initialCategory ? [initialCategory] : ALL_CATEGORIES.map((c) => c.name)
  );
  const [selectedLevels, setSelectedLevels] = useState<SkillLevel[]>([
    'Beginner',
    'Intermediate',
    'Advanced',
    'All Levels',
  ]);
  const [duration, setDuration] = useState<DurationBucket>('all');
  const [minRating, setMinRating] = useState<number>(4.0);
  const [sortBy, setSortBy] = useState<
    'popular' | 'rating' | 'newest' | 'price-asc'
  >('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategories([initialCategory]);
      setCurrentPage(1);
    }
  }, [initialCategory]);

  const toggleCategory = (cat: CourseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setCurrentPage(1);
  };

  const toggleLevel = (lvl: SkillLevel) => {
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((l) => l !== lvl) : [...prev, lvl]
    );
    setCurrentPage(1);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategories(ALL_CATEGORIES.map((c) => c.name));
    setSelectedLevels(['Beginner', 'Intermediate', 'Advanced', 'All Levels']);
    setDuration('all');
    setMinRating(4.0);
    setSortBy('popular');
    setCurrentPage(1);
  };

  const handleTrendingClick = (keyword: string, cat: CourseCategory) => {
    setSearchQuery(keyword);
    setSelectedCategories([cat]);
    setCurrentPage(1);
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = COURSES_DATA.filter((course) => {
      if (!selectedCategories.includes(course.category)) return false;
      if (
        course.level !== 'All Levels' &&
        !selectedLevels.includes(course.level)
      ) {
        return false;
      }
      if (duration !== 'all' && course.durationBucket !== duration) return false;
      if (course.rating < minRating) return false;
      if (q) {
        const hay = `${course.title} ${course.description} ${course.category} ${course.instructor}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.popularityRank - b.popularityRank;
        case 'price-asc':
          return a.numericPrice - b.numericPrice;
        case 'popular':
        default:
          return a.popularityRank - b.popularityRank;
      }
    });
  }, [searchQuery, selectedCategories, selectedLevels, duration, minRating, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleCourses = filteredCourses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="flex-1 flex flex-col">
      {/* Compact Page Intro Banner */}
      <section className="relative bg-gradient-to-r from-[#0a3826] via-[#0d4530] to-[#0a3826] text-white overflow-hidden py-9 border-b border-emerald-900/40">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#6ee7b7 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-emerald-200/85 mb-2.5"
            >
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3 h-3" />
                <span>Home</span>
              </button>
              <span className="text-emerald-500/70">/</span>
              <span className="text-[#f07412] font-semibold">Courses</span>
            </nav>

            <p className="text-xs font-semibold text-emerald-200 mb-2">
              Catalog 2026 <span className="mx-1.5 text-emerald-500">·</span> Over 100+ accredited modules
            </p>

            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2.5">
              Explore Our <span className="text-[#f07412]">Courses</span>
            </h1>

            <p className="text-sm md:text-base text-emerald-100/90 leading-relaxed font-normal">
              Build industry-aligned expertise through practical, career-focused learning. Discover hands-on curriculums designed by senior practitioners in software, AI, hardware, and academic mastery.
            </p>

            {/* Interactive Trending Quick Filters */}
            <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
              <span className="text-emerald-200/80 font-medium mr-1">Trending:</span>
              <button
                type="button"
                onClick={() => handleTrendingClick('Full-Stack', 'Programming & Dev')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 whitespace-nowrap cursor-pointer"
              >
                Full Stack Web
              </button>
              <button
                type="button"
                onClick={() => handleTrendingClick('AI', 'Data Science & AI')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 whitespace-nowrap cursor-pointer"
              >
                Machine Learning &amp; AI
              </button>
              <button
                type="button"
                onClick={() => handleTrendingClick('IoT', 'Electronics & IoT')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 whitespace-nowrap cursor-pointer"
              >
                Embedded IoT
              </button>
              <button
                type="button"
                onClick={() => handleTrendingClick('Placement', 'Skill & Career Dev')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 whitespace-nowrap cursor-pointer"
              >
                Career Placement
              </button>
            </div>
          </div>

          {/* Right Education Illustration Card */}
          <div className="relative shrink-0 w-full max-w-xs md:w-80 group">
            <div className="relative bg-white rounded-2xl p-2 shadow-xl border border-emerald-800/30 overflow-hidden">
              <ResilientImage
                src={IMAGES.fullstackAi}
                alt="D2 Learning Root Academy Course Universe"
                className="w-full h-44 object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md py-1.5 px-3 rounded-lg shadow-xs flex items-center justify-between text-slate-800 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-[#0a3826]">
                  <Award className="w-3.5 h-3.5 text-[#f07412]" />
                  Certified Credentials
                </span>
                <span className="text-[11px] text-emerald-800 font-bold">100% Practical</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Discovery Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-1 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#05623e]" />
                <h2 className="font-bold text-slate-900 text-base">Filter Courses</h2>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-[#f07412] hover:text-[#d86208] hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Sidebar Search */}
            <div className="mb-6">
              <label
                htmlFor="sidebar-course-search"
                className="block text-xs font-bold text-slate-700 mb-2"
              >
                Search Keywords
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="sidebar-course-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="e.g. Python, Arduino..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[#05623e] focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-700">Categories</h3>
                <span className="text-[11px] text-slate-400 font-medium">5 Topics</span>
              </div>
              <div className="space-y-1.5">
                {ALL_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat.name);
                  return (
                    <label
                      key={cat.name}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-[#f3fbf6] cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat.name)}
                          className="w-4 h-4 rounded accent-[#05623e]"
                        />
                        <span>{cat.short}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                        {cat.count}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Skill Level */}
            <div className="mb-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-700 mb-3">Skill Level</h3>
              <div className="space-y-2">
                {SKILL_LEVELS.map((lvl) => (
                  <label
                    key={lvl.label}
                    className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer hover:text-[#0a3826]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLevels.includes(lvl.label)}
                      onChange={() => toggleLevel(lvl.label)}
                      className="w-4 h-4 rounded accent-[#05623e]"
                    />
                    <span>
                      {lvl.label}{' '}
                      <span className="text-slate-400 tabular-nums">({lvl.count})</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div className="mb-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-700 mb-3">Duration</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    { id: 'all', label: 'All Lengths' },
                    { id: '1-4 Weeks', label: '1-4 Weeks' },
                    { id: '1-3 Months', label: '1-3 Months' },
                    { id: '3+ Months', label: '3+ Months' },
                  ] as const
                ).map((item) => {
                  const active = duration === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setDuration(item.id);
                        setCurrentPage(1);
                      }}
                      className={`py-2 px-2.5 rounded-xl border text-center transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#05623e] bg-[#eaf5ee] text-[#0a3826] font-semibold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 font-medium'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimum Rating */}
            <div className="pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-700 mb-3">Minimum Rating</h3>
              <div className="space-y-2">
                {[
                  { value: 4.9, label: '4.9 & up' },
                  { value: 4.5, label: '4.5 & up' },
                  { value: 4.0, label: '4.0 & up' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer hover:text-[#0a3826]"
                  >
                    <input
                      type="radio"
                      name="rating_filter"
                      checked={minRating === opt.value}
                      onChange={() => {
                        setMinRating(opt.value);
                        setCurrentPage(1);
                      }}
                      className="w-4 h-4 accent-[#f07412]"
                    />
                    <span className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {opt.label}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Need Guidance Card */}
            <div className="mt-7 p-4 rounded-xl bg-gradient-to-br from-[#eaf5ee] to-white border border-[#d4ebd9] text-center">
              <div className="w-9 h-9 mx-auto rounded-full bg-[#05623e] text-white flex items-center justify-center mb-2 shadow-xs">
                <Headset className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-[#0a3826]">Unsure which course?</h4>
              <p className="text-[11px] text-slate-600 mt-1 mb-3 leading-relaxed">
                Speak with our academic counselors for a customized roadmap.
              </p>
              <button
                type="button"
                onClick={onBookCounseling}
                className="w-full py-2 px-3 rounded-lg bg-[#0a3826] hover:bg-[#06261a] text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
              >
                Book Free Counseling
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <section className="lg:col-span-3 space-y-6">
            {/* Top Search & Sort Bar */}
            <div className="bg-white rounded-2xl p-4 md:p-5 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by topic, skill or certification..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-[#05623e] focus:bg-white transition-colors"
                />
              </div>

              <div className="flex items-center flex-wrap gap-3 self-end md:self-auto">
                <div className="text-xs font-medium text-slate-500 whitespace-nowrap tabular-nums">
                  Showing{' '}
                  <span className="font-bold text-slate-800">{visibleCourses.length}</span>{' '}
                  of{' '}
                  <span className="font-bold text-slate-800">{filteredCourses.length}</span>{' '}
                  courses
                </div>

                <div className="h-4 w-px bg-slate-200 hidden sm:block" />

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 font-medium hidden sm:inline">
                    Sort by:
                  </span>
                  <select
                    aria-label="Sort courses"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as 'popular' | 'rating' | 'newest' | 'price-asc'
                      )
                    }
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#05623e] cursor-pointer"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="newest">Newest First</option>
                    <option value="price-asc">Price: Low to High</option>
                  </select>
                </div>

                <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid View"
                    title="Grid View"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-[#05623e] shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List View"
                    title="List View"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-[#05623e] shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Course Cards Grid or List */}
            {visibleCourses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <p className="text-base font-bold text-slate-900">
                  No courses match your current filter selection
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try widening your skill level or duration filters, or clear your keyword search.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#0a3826] text-white text-xs font-bold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {visibleCourses.map((course) => {
                  const isOrangeTheme =
                    course.category === 'Data Science & AI' ||
                    course.category === 'Skill & Career Dev';

                  return (
                    <article
                      key={course.id}
                      className={`bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 flex group ${
                        viewMode === 'list'
                          ? 'flex-col sm:flex-row'
                          : 'flex-col'
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden bg-slate-100 shrink-0 ${
                          viewMode === 'list' ? 'sm:w-64 h-44 sm:h-auto' : 'h-44 w-full'
                        }`}
                      >
                        <ResilientImage
                          src={course.image}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="text-xs font-medium text-slate-500 mb-1.5">
                          <span
                            className={`font-semibold ${
                              isOrangeTheme ? 'text-[#d86208]' : 'text-[#05623e]'
                            }`}
                          >
                            {course.category}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{course.level}</span>
                        </div>

                        <h3 className="font-extrabold text-slate-900 text-base group-hover:text-[#05623e] transition-colors leading-snug line-clamp-1 mb-1.5">
                          {course.title}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                          {course.description}
                        </p>

                        <div className="flex items-center gap-3 pt-3 border-t border-slate-100 mb-3">
                          <div
                            className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                              isOrangeTheme
                                ? 'bg-orange-100 text-[#f07412]'
                                : 'bg-emerald-100 text-[#05623e]'
                            }`}
                          >
                            {course.instructorInitials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {course.instructor}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {course.instructorRole}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-bold text-amber-800 tabular-nums shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span>{course.rating}</span>
                            <span className="text-slate-400 font-normal text-[10px]">
                              ({course.reviewCount})
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl mb-4 font-medium tabular-nums">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#05623e]" />
                            {course.durationLabel}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <PlayCircle className="w-3.5 h-3.5 text-[#05623e]" />
                            {course.lessonsLabel}
                          </span>
                        </div>

                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <div className="tabular-nums">
                            {course.originalPrice && (
                              <span className="text-[10px] text-slate-400 line-through block">
                                {course.originalPrice}
                              </span>
                            )}
                            <div
                              className={`text-base font-extrabold ${
                                course.isFree ? 'text-[#05623e]' : 'text-[#0a3826]'
                              }`}
                            >
                              {course.price}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectCourse(course)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-colors whitespace-nowrap cursor-pointer ${
                              isOrangeTheme
                                ? 'bg-[#fff5ee] hover:bg-[#f07412] text-[#d86208] hover:text-white'
                                : 'bg-[#eaf5ee] hover:bg-[#05623e] text-[#05623e] hover:text-white'
                            }`}
                          >
                            <span>View Course</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {filteredCourses.length > 0 && (
              <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80">
                <p className="text-xs text-slate-500 tabular-nums">
                  Page <span className="font-bold text-slate-800">{safePage}</span> of{' '}
                  <span className="font-bold text-slate-800">{totalPages}</span> ·{' '}
                  {filteredCourses.length} matching courses
                </p>

                <nav
                  className="flex items-center gap-1.5"
                  aria-label="Course list pagination"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300 flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center transition-colors tabular-nums cursor-pointer ${
                          safePage === pageNum
                            ? 'bg-[#0a3826] text-white shadow-xs'
                            : 'border border-slate-200 text-slate-700 hover:bg-[#eaf5ee] hover:border-[#05623e]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className="w-9 h-9 rounded-xl border border-slate-200 text-slate-700 hover:text-[#05623e] hover:bg-[#eaf5ee] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>
              </div>
            )}
          </section>
        </div>
      </main>

      <AdvisoryBanner
        title="Not sure which learning program fits your goals?"
        subtitle="Our student mentors evaluate your current technical background and design a personalized curriculum pathway for college, placements, or industry transition."
        secondaryLabel="Download Syllabus PDF"
        onScheduleCall={onBookCounseling}
        onSecondaryAction={() => {
          triggerTextDownload(
            'D2-Learning-2026-Course-Catalog.txt',
            COURSES_DATA.map(
              (c) =>
                `${c.title} (${c.category} | ${c.level} | ${c.durationLabel}) - ${c.price}\n${c.description}\n`
            ).join('\n---\n\n')
          );
          onShowToast('Downloaded D2 Learning 2026 Course Catalog.');
        }}
      />
    </div>
  );
};
