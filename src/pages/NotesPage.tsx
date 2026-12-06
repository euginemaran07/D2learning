import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Eye, FileText, Lock } from 'lucide-react';
import type { DocumentDTO, PaginatedResponse } from '@shared/types/domain';
import { api } from '../lib/api';
import { ACADEMY_CONFIG } from '../config/academy';
import { PageMeta } from '../components/PageMeta';
import { SecureDocumentModal } from '../components/SecureDocumentModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { SearchInput } from '../components/ui/SearchInput';
import { CardGridSkeleton } from '../components/ui/Skeleton';

export const NotesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [activeDoc, setActiveDoc] = useState<DocumentDTO | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['documents', 'public', search],
    queryFn: () => {
      const qs = new URLSearchParams({ visibility: 'public', limit: '50' });
      if (search.trim()) qs.set('search', search.trim());
      return api.get<PaginatedResponse<DocumentDTO>>(`/documents?${qs.toString()}`);
    },
  });

  const allDocs = data?.data ?? [];
  const docTypes = ['ALL', ...Array.from(new Set(allDocs.map((d) => d.docType)))];
  const visibleDocs =
    selectedType === 'ALL' ? allDocs : allDocs.filter((d) => d.docType === selectedType);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <PageMeta
          title={`Study Notes & Materials | ${ACADEMY_CONFIG.names.primary}`}
          description="Open-access math worksheets, abacus practice sheets, phonics guides, and language notes from D2 Learning Root Academy."
        />

        <Card className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-2 border-[var(--border-strong)]">
          <div className="space-y-2 max-w-2xl">
            <Badge tone="coral">Open Study Library</Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              Study Notes &amp; Practice Materials
            </h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Browse curated abacus drills, Vedic math reference charts, phonics sound guides,
              and Tamil/Hindi starter sheets in our protected web document viewer.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search abacus, phonics, tables..."
              aria-label="Search study notes"
            />
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          {docTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`min-h-10 px-4 py-2 rounded-full text-xs font-extrabold transition-colors ${
                selectedType === type
                  ? 'bg-[var(--accent-primary)] text-white shadow-[var(--shadow-card)]'
                  : 'bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {type === 'ALL' ? 'All Materials' : type}
            </button>
          ))}
        </div>

        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : visibleDocs.length === 0 ? (
          <EmptyState
            title="No public study materials found"
            description="Try clearing the search filter or check back when instructors publish new practice sheets."
            icon={<BookOpen className="w-6 h-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDocs.map((doc) => (
              <Card
                key={doc.id}
                className="p-6 flex flex-col justify-between gap-4 border-2 border-[var(--border-subtle)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="teal">{doc.docType}</Badge>
                    {doc.webViewOnly && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)]">
                        <Lock
                          className="w-3 h-3 text-[var(--accent-secondary)]"
                          aria-hidden="true"
                        />
                        Web View Only
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--surface-tint)] border border-[var(--border-default)] flex items-center justify-center text-[var(--accent-primary)] shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-base text-[var(--text-primary)] leading-snug">
                        {doc.title}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {doc.courseTitle ?? 'General Math & Language Practice'}
                      </p>
                    </div>
                  </div>

                  {doc.description && (
                    <p className="text-xs text-[var(--text-body)] leading-relaxed line-clamp-3">
                      {doc.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {doc.mimeType === 'application/pdf' ? 'PDF Document' : 'Image Sheet'}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveDoc(doc)}
                    className="gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Open in Viewer
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <SecureDocumentModal document={activeDoc} onClose={() => setActiveDoc(null)} />
      </div>
    </div>
  );
};
