import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileCode2,
  FileText,
  Filter,
  Flame,
  GraduationCap,
  Home,
  Search,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import { IMAGES, RESOURCES_DATA } from '../data/academyData';
import {
  PageRoute,
  ResourceCategory,
  ResourceFormat,
  ResourceItem,
} from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { triggerTextDownload } from '../components/Modals';
import { ResilientImage } from '../components/ResilientImage';

interface ResourcesPageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectResource: (resource: ResourceItem) => void;
  onDownloadResource: (resource: ResourceItem) => void;
  onOpenRequestModal: () => void;
  onScheduleCall: () => void;
  onShowToast: (msg: string) => void;
}

const CATEGORIES: ResourceCategory[] = [
  'All Resources',
  'Study Notes',
  'Tutorials & Walkthroughs',
  'Practice Sets & Labs',
  'Career Guides & Interview Prep',
];

const PAGE_SIZE = 6;

export const ResourcesPage: React.FC<ResourcesPageProps> = ({
  onNavigate,
  onSelectResource,
  onDownloadResource,
  onOpenRequestModal,
  onScheduleCall,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] =
    useState<ResourceCategory>('All Resources');
  const [formatFilter, setFormatFilter] = useState<ResourceFormat>('All Formats');
  const [sortBy, setSortBy] = useState<'downloads' | 'recent' | 'rating'>(
    'downloads'
  );
  const [currentPage, setCurrentPage] = useState(1);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = RESOURCES_DATA.filter((res) => {
      if (activeCategory !== 'All Resources' && res.category !== activeCategory) {
        return false;
      }
      if (formatFilter !== 'All Formats' && res.format !== formatFilter) {
        return false;
      }
      if (q) {
        const hay = `${res.title} ${res.summary} ${res.domain} ${res.formatLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'recent') return a.recencyDays - b.recencyDays;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.downloadsCount - a.downloadsCount;
    });
  }, [searchQuery, activeCategory, formatFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredResources.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleResources = filteredResources.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const popularDownloads = useMemo(
    () =>
      [...RESOURCES_DATA]
        .sort((a, b) => b.downloadsCount - a.downloadsCount)
        .slice(0, 3),
    []
  );

  const recentlyAdded = useMemo(
    () =>
      [...RESOURCES_DATA]
        .sort((a, b) => a.recencyDays - b.recencyDays)
        .slice(0, 3),
    []
  );

  const getDomainButtonStyle = (accent: ResourceItem['accentColor']) => {
    switch (accent) {
      case 'orange':
        return 'bg-orange-50 hover:bg-orange-100 text-orange-950';
      case 'teal':
        return 'bg-teal-50 hover:bg-teal-100 text-teal-900';
      case 'green':
        return 'bg-green-50 hover:bg-green-100 text-green-950';
      case 'amber':
        return 'bg-amber-50 hover:bg-amber-100 text-amber-950';
      default:
        return 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900';
    }
  };

  const getDomainTextStyle = (accent: ResourceItem['accentColor']) => {
    switch (accent) {
      case 'orange':
        return 'text-[#EA580C]';
      case 'teal':
        return 'text-teal-800';
      case 'green':
        return 'text-green-800';
      case 'amber':
        return 'text-amber-800';
      default:
        return 'text-emerald-800';
    }
  };

  return (
    <div className="flex-1 flex flex-col leaf-pattern-bg">
      {/* Hero Page Header */}
      <section className="relative bg-gradient-to-b from-[#F2FBF7] to-white pt-10 pb-12 border-b border-emerald-100/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-semibold text-slate-500"
            >
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-[#0B3B2C] font-bold">Resources</span>
            </nav>

            <span className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
              Academic &amp; Industry Archive
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-emerald-800 text-xs font-semibold mb-3">
                <BookOpen className="w-4 h-4 text-orange-500" />
                <span>Open Curriculum Repository</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B3B2C] tracking-tight leading-[1.18]">
                Learning{' '}
                <span className="text-[#EA580C] underline decoration-emerald-200 underline-offset-4 decoration-4">
                  Resources
                </span>{' '}
                &amp; Knowledge Vault
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                Explore our curated repository of verified study guides, comprehensive notes, step-by-step tutorials, and hands-on practice materials designed to accelerate your technical and academic mastery.
              </p>

              <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left tabular-nums">
                <div className="bg-white/90 p-3 rounded-xl border border-emerald-100 shadow-xs">
                  <div className="text-emerald-800 font-extrabold text-xl">450+</div>
                  <div className="text-[12px] text-slate-500 font-medium">
                    Verified Guides
                  </div>
                </div>
                <div className="bg-white/90 p-3 rounded-xl border border-emerald-100 shadow-xs">
                  <div className="text-[#EA580C] font-extrabold text-xl">100% Free</div>
                  <div className="text-[12px] text-slate-500 font-medium">For Learners</div>
                </div>
                <div className="bg-white/90 p-3 rounded-xl border border-emerald-100 shadow-xs">
                  <div className="text-emerald-800 font-extrabold text-xl">Weekly</div>
                  <div className="text-[12px] text-slate-500 font-medium">
                    Fresh Updates
                  </div>
                </div>
                <div className="bg-white/90 p-3 rounded-xl border border-emerald-100 shadow-xs">
                  <div className="text-[#EA580C] font-extrabold text-xl">
                    PDF &amp; Code
                  </div>
                  <div className="text-[12px] text-slate-500 font-medium">
                    Direct Downloads
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Graphic Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-white group">
                <ResilientImage
                  src={IMAGES.resourcesDesk}
                  alt="Study guides, engineering notebooks, and mathematical reference sheets"
                  className="w-full h-64 sm:h-72 object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B3B2C]/85 via-black/25 to-transparent flex items-end p-5">
                  <div className="text-white">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Featured Collection
                    </p>
                    <p className="font-bold text-sm sm:text-base mt-1 text-white">
                      Master Formula Cheatsheets &amp; Lab Handbooks
                    </p>
                    <span className="text-xs text-emerald-100">
                      Includes CS, IoT, AI, and Engineering Mathematics
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Search & Filter Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 -mt-6 relative z-20 w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-4 sm:p-5">
          <div className="relative flex items-center mb-4">
            <Search className="w-4 h-4 absolute left-4 text-emerald-700" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search notes, tutorials, practice sheets, or interview cheat sheets..."
              className="w-full pl-11 pr-28 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all text-sm font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-lg absolute right-2 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            {/* Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B3B2C] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Format & Sort Dropdowns */}
            <div className="flex items-center gap-2.5 justify-end shrink-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <Filter className="w-3.5 h-3.5 text-emerald-700" />
                <select
                  aria-label="Filter by format"
                  value={formatFilter}
                  onChange={(e) => {
                    setFormatFilter(e.target.value as ResourceFormat);
                    setCurrentPage(1);
                  }}
                  className="text-xs font-bold border border-slate-200 rounded-lg py-1.5 px-2.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="All Formats">All Formats</option>
                  <option value="PDF Guide">PDF Guide</option>
                  <option value="Code Repo">Code Repo</option>
                  <option value="Interactive Notebook">Interactive Notebook</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <span className="text-slate-400">Sort:</span>
                <select
                  aria-label="Sort resources"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'downloads' | 'recent' | 'rating'
                    )
                  }
                  className="text-xs font-bold border border-slate-200 rounded-lg py-1.5 px-2.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="downloads">Most Downloaded</option>
                  <option value="recent">Most Recent</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Two-Column Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10 flex-grow w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Primary Resource Cards */}
          <section className="lg:col-span-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#0B3B2C] tabular-nums">
                Curated Learning Materials ({filteredResources.length} Available)
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
            </div>

            {visibleResources.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-emerald-100 text-center space-y-3">
                <p className="text-base font-bold text-slate-900">
                  No resources match your search criteria
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All Resources');
                    setFormatFilter('All Formats');
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0B3B2C] text-white text-xs font-bold cursor-pointer"
                >
                  Show All Resources
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {visibleResources.map((res) => (
                  <article
                    key={res.id}
                    className="bg-white rounded-2xl p-5 border border-emerald-100/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5 text-xs">
                        <span
                          className={`font-bold ${getDomainTextStyle(
                            res.accentColor
                          )}`}
                        >
                          {res.domain}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {res.formatLabel}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {res.title}
                      </h3>

                      <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">
                        {res.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-3 font-medium tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {res.updatedLabel}
                        </span>
                        <span className="font-bold text-slate-700 inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {res.rating}{' '}
                          <span className="text-slate-400 font-normal">
                            ({res.downloadsLabel})
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectResource(res)}
                          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${getDomainButtonStyle(
                            res.accentColor
                          )}`}
                        >
                          <span>View Resource</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadResource(res)}
                          aria-label={`Download ${res.title}`}
                          title="Quick Download"
                          className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-600 hover:text-emerald-700 transition-colors text-slate-600 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            {filteredResources.length > 0 && (
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200">
                <p className="text-xs text-slate-500 font-medium tabular-nums">
                  Showing{' '}
                  <strong className="text-slate-800">{visibleResources.length}</strong>{' '}
                  of{' '}
                  <strong className="text-slate-800">
                    {filteredResources.length}
                  </strong>{' '}
                  verified educational resources
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:border-emerald-600 hover:text-emerald-800 flex items-center justify-center text-xs transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCurrentPage(num)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs tabular-nums transition-colors cursor-pointer ${
                          safePage === num
                            ? 'bg-[#0B3B2C] text-white shadow-xs'
                            : 'border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className="w-8 h-8 rounded-lg border border-slate-200 text-slate-700 hover:border-emerald-600 hover:text-emerald-800 flex items-center justify-center text-xs transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Right Column: Sidebar Panels */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Panel 1: Popular Downloads */}
            <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <h3 className="font-extrabold text-sm text-[#0B3B2C] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#EA580C]" />
                  <span>Popular Downloads</span>
                </h3>
                <span className="text-[11px] font-bold text-emerald-700">
                  Top Ranked
                </span>
              </div>

              <div className="space-y-3.5">
                {popularDownloads.map((item, idx) => (
                  <div key={item.id} className="flex items-start gap-3 group">
                    <span
                      className={`w-6 h-6 rounded-full text-white flex items-center justify-center font-extrabold text-xs shrink-0 mt-0.5 tabular-nums ${
                        idx === 0
                          ? 'bg-[#EA580C]'
                          : idx === 1
                          ? 'bg-emerald-800'
                          : 'bg-emerald-700'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectResource(item)}
                        className="text-xs font-bold text-slate-800 group-hover:text-[#EA580C] transition-colors leading-snug text-left cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Download className="w-3 h-3 text-emerald-600" />
                          {item.downloadsLabel} downloads
                        </span>
                        <button
                          type="button"
                          onClick={() => onDownloadResource(item)}
                          className="text-[#EA580C] font-semibold hover:underline cursor-pointer"
                        >
                          {item.format}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel 2: Recently Added */}
            <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <h3 className="font-extrabold text-sm text-[#0B3B2C] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Recently Added</span>
                </h3>
                <span className="text-[11px] text-slate-400 font-medium">
                  This Week
                </span>
              </div>

              <ul className="space-y-3">
                {recentlyAdded.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 pb-2.5 border-b border-slate-50 last:border-b-0 last:pb-0"
                  >
                    {item.format === 'Code Repo' ? (
                      <FileCode2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <FileText className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectResource(item)}
                        className="text-xs font-semibold text-slate-800 hover:text-emerald-700 text-left transition-colors cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
                        {item.updatedLabel}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Panel 3: Need Custom Study Materials */}
            <div className="bg-gradient-to-br from-[#F2FBF7] to-[#E6F4EA] rounded-2xl p-6 border border-emerald-200/80 text-center">
              <div className="w-12 h-12 rounded-full bg-white text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-xs border border-emerald-100">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm text-[#0B3B2C]">
                Need Custom Study Materials?
              </h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-normal">
                Looking for a specific subject rubric or lab code? Submit a resource request to our curriculum faculty.
              </p>
              <button
                type="button"
                onClick={onOpenRequestModal}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0B3B2C] hover:bg-[#072e23] text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
              >
                <span>Request Resource</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </aside>
        </div>
      </main>

      <AdvisoryBanner
        title="Ready to accelerate your learning journey? Speak with our Academic Advisors today."
        subtitle="Get personalized guidance on selecting learning tracks, university project reviews, or career development bootcamps."
        secondaryLabel="Download Resource Pack"
        onScheduleCall={onScheduleCall}
        onSecondaryAction={() => {
          triggerTextDownload(
            'D2-Learning-Starter-Resource-Pack.txt',
            RESOURCES_DATA.map(
              (r) =>
                `${r.title} (${r.domain} - ${r.formatLabel})\n${r.summary}\n`
            ).join('\n---\n\n')
          );
          onShowToast('Downloaded D2 Learning Starter Resource Pack.');
        }}
      />
    </div>
  );
};
