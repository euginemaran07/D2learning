import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  Download,
  Filter,
  Flame,
  Home,
  Lock,
  Search,
  Send,
  Star,
} from 'lucide-react';
import type { PaginatedResponse, ResourceDTO } from '@shared/types/domain';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { formatDateShort, formatShortCount } from '../lib/format';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { ResourceDialog } from '../features/modals/ResourceDialog';
import { ResourceRequestDialog } from '../features/modals/ResourceRequestDialog';

const CATEGORIES = [
  'All Resources',
  'Study Notes',
  'Tutorials & Walkthroughs',
  'Practice Sets & Labs',
  'Career Guides & Interview Prep',
] as const;

export const ResourcesPage: React.FC = () => {
  const { openCounseling } = useOutletContext<PublicOutletContext>();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All Resources');
  const [formatFilter, setFormatFilter] = useState<string>('All Formats');
  const [sortBy, setSortBy] = useState<'downloads' | 'recent' | 'rating'>('downloads');
  const [page, setPage] = useState(1);

  const [selectedResource, setSelectedResource] = useState<ResourceDTO | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '6');
    params.set('sort', sortBy);
    if (activeCategory !== 'All Resources') params.set('category', activeCategory);
    if (formatFilter !== 'All Formats') params.set('format', formatFilter);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    return params.toString();
  }, [page, sortBy, activeCategory, formatFilter, searchQuery]);

  const { data, isLoading } = useQuery({
    queryKey: ['resources', queryString],
    queryFn: () => api.get<PaginatedResponse<ResourceDTO>>(`/resources?${queryString}`),
  });

  const { data: topRes } = useQuery({
    queryKey: ['resources', 'popular'],
    queryFn: () =>
      api.get<PaginatedResponse<ResourceDTO>>('/resources?limit=3&sort=downloads'),
  });

  const resources = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit: 6, total: 0, totalPages: 1 };
  const popularDownloads = topRes?.data ?? [];

  const handleDownload = (res: ResourceDTO) => {
    window.open(
      `/api/v1/resources/${encodeURIComponent(res.id)}/download`,
      '_blank',
      'noopener'
    );
    showToast(`Downloading "${res.title}"`);
    setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: ['resources'] });
    }, 600);
  };

  return (
    <div className="flex-1 flex flex-col leaf-pattern-bg">
      <PageMeta
        title="Learning Resources & Knowledge Vault"
        description="Download verified study guides, PyTorch notebooks, ESP32 hardware handbooks, and system design playbooks."
      />

      <section className="bg-[var(--surface-tint)] pt-10 pb-12 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] mb-6"
          >
            <Link
              to="/"
              className="hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-bold">Resources</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[var(--accent-primary)] text-xs font-semibold mb-3">
                <BookOpen className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>Open &amp; Cohort Curriculum Repository</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-tight">
                Learning <span className="text-[var(--accent-secondary)]">Resources</span>{' '}
                &amp; Knowledge Vault
              </h1>
              <p className="mt-4 text-base text-[var(--text-body)] leading-relaxed max-w-2xl">
                Curated study notes, code starter packs, and engineering cheat sheets
                maintained by Root Academy faculty.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-[var(--shadow-elevated)] border-4 border-[var(--surface-card)]">
                <ResilientImage
                  src="/media/resources_study_desk"
                  alt="Study guides, engineering notebooks, and reference cards"
                  priority
                  className="w-full h-60 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 -mt-6 relative z-20 w-full">
        <div className="bg-[var(--surface-card)] rounded-2xl shadow-[var(--shadow-elevated)] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent-primary)]" />
            <input
              type="text"
              aria-label="Search study resources"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search notes, tutorials, practice sets, or interview cheat sheets..."
              className="w-full min-h-11 pl-11 pr-4 py-3 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-xl text-base md:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
            />
          </div>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
            <div
              data-allow-x-scroll="true"
              className="flex items-center gap-1.5 overflow-x-auto pb-1.5 lg:pb-0 -mx-1 px-1"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setPage(1);
                  }}
                  className={`min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    activeCategory === cat
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--surface-tint)] text-[var(--text-body)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 justify-between sm:justify-end shrink-0">
              <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                <Filter className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                <select
                  aria-label="Filter by format"
                  value={formatFilter}
                  onChange={(e) => {
                    setFormatFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:w-auto min-h-11 sm:min-h-9 text-base md:text-xs font-bold border border-[var(--border-default)] rounded-lg py-2 px-2.5 bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                >
                  <option value="All Formats">All Formats</option>
                  <option value="PDF Guide">PDF Guide</option>
                  <option value="Code Repo">Code Repo</option>
                  <option value="Interactive Notebook">Interactive Notebook</option>
                </select>
              </div>

              <select
                aria-label="Sort resources"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="flex-1 sm:flex-initial min-h-11 sm:min-h-9 text-base md:text-xs font-bold border border-[var(--border-default)] rounded-lg py-2 px-2.5 bg-[var(--surface-subtle)] text-[var(--text-primary)]"
              >
                <option value="downloads">Most Downloaded</option>
                <option value="recent">Most Recent</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 flex-grow w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-8 space-y-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] tabular-nums">
              Curated Learning Materials ({meta.total})
            </h2>

            {isLoading ? (
              <CardGridSkeleton count={4} />
            ) : resources.length === 0 ? (
              <EmptyState
                title="No matching resources"
                description="Try clearing your search or selecting All Formats."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('All Resources');
                      setFormatFilter('All Formats');
                      setPage(1);
                    }}
                    className="px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold"
                  >
                    Show All Resources
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {resources.map((res) => (
                  <article
                    key={res.id}
                    className="bg-[var(--surface-card)] rounded-2xl p-5 border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5 text-xs">
                        <span className="font-bold text-[var(--accent-primary)]">
                          {res.domain}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {res.visibility === 'enrolled' && (
                            <Badge tone="green">
                              <Lock className="w-3 h-3" /> Cohort
                            </Badge>
                          )}
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {res.formatLabel}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                        {res.title}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                        {res.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-3 tabular-nums">
                        <span>Updated {formatDateShort(res.updatedAt)}</span>
                        <span className="font-bold text-[var(--text-primary)] inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-[var(--accent-secondary)] text-[var(--accent-secondary)]" />
                          {res.rating} ({formatShortCount(res.downloadsCount)})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedResource(res)}
                          className="flex-1 min-h-11 sm:min-h-9 py-2 px-3 rounded-xl bg-[var(--surface-tint)] hover:bg-[var(--surface-tint-hover)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          <span>View Resource</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(res)}
                          aria-label={`Download ${res.title}`}
                          className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl border border-[var(--border-default)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center shrink-0"
                        >
                          <Download className="w-4 h-4" />
                        </button>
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
              visibleCount={resources.length}
              onPageChange={setPage}
              label="resources"
            />
          </section>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[var(--surface-card)] rounded-2xl p-5 border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
              <h3 className="font-extrabold text-sm text-[var(--text-primary)] flex items-center gap-2 mb-4 pb-2 border-b border-[var(--border-subtle)]">
                <Flame className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>Popular Downloads</span>
              </h3>
              <div className="space-y-3.5">
                {popularDownloads.map((item, idx) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center font-extrabold text-xs shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedResource(item)}
                        className="text-xs font-bold text-[var(--text-primary)] hover:text-[var(--accent-secondary)] text-left leading-snug"
                      >
                        {item.title}
                      </button>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 tabular-nums">
                        {formatShortCount(item.downloadsCount)} downloads · {item.format}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[var(--surface-tint)] rounded-2xl p-6 border border-[var(--border-default)] text-center space-y-3">
              <h3 className="font-extrabold text-sm text-[var(--text-primary)]">
                Need Custom Study Materials?
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Submit a request for a specific syllabus cheatsheet or lab starter to our
                curriculum faculty.
              </p>
              <button
                type="button"
                onClick={() => setRequestOpen(true)}
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold rounded-xl"
              >
                <span>Request Resource</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </aside>
        </div>
      </div>

      <AdvisoryBanner
        title="Ready to accelerate your learning journey?"
        subtitle="Talk with an advisor or explore our full course catalog."
        secondaryLabel="Explore Courses"
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => navigate('/courses')}
      />

      <ResourceDialog
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onDownload={handleDownload}
      />

      <ResourceRequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
    </div>
  );
};
