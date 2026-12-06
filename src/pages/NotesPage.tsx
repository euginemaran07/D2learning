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
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d]">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <PageMeta
          title={`Study Notes & Materials | ${ACADEMY_CONFIG.names.primary}`}
          description="Open-access math worksheets, abacus practice sheets, phonics guides, and language notes from D2 Learning Root Academy."
        />

        <Card className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-2 border-[#F8B91E]/50">
          <div className="space-y-2 max-w-2xl">
            <Badge tone="coral">Open Study Library</Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172347] dark:text-white">
              Study Notes &amp; Practice Materials
            </h1>
            <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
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
                  ? 'bg-[#172347] text-white dark:bg-amber-400 dark:text-[#172347]'
                  : 'bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 text-slate-700 dark:text-emerald-100 hover:border-[#172347]'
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
                className="p-6 flex flex-col justify-between gap-4 border-2 border-slate-200/80 dark:border-emerald-900"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="teal">{doc.docType}</Badge>
                    {doc.webViewOnly && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-emerald-200/75">
                        <Lock className="w-3 h-3 text-[#F26A21]" aria-hidden="true" />
                        Web View Only
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF9E6] dark:bg-emerald-950/70 border border-[#F8B91E]/60 flex items-center justify-center text-[#9A6B00] dark:text-amber-300 shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-base text-[#172347] dark:text-white leading-snug">
                        {doc.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-emerald-200/75 mt-0.5">
                        {doc.courseTitle ?? 'General Math & Language Practice'}
                      </p>
                    </div>
                  </div>

                  {doc.description && (
                    <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed line-clamp-3">
                      {doc.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-emerald-900">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-emerald-200/70">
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
