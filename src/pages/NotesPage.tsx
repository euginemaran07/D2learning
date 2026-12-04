import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Eye, FileText, Lock } from 'lucide-react';
import type { DocumentDTO, PaginatedResponse } from '@shared/types/domain';
import { api } from '../lib/api';
import { CONTENT_CONFIG } from '../config/content';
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
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageMeta
        title="Study Notes & Materials"
        description={`Open-access study guides, worksheets, and reference notes from ${CONTENT_CONFIG.brandName}.`}
      />

      <Card className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <Badge tone="coral">Open Study Library</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Study Notes &amp; Materials
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/80">
            Browse curated engineering notes, architecture checklists, and practice sheets in
            our inline web document viewer.
          </p>
        </div>

        <div className="w-full lg:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search notes or topics..."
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
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              selectedType === type
                ? 'bg-[#063a23] text-white dark:bg-emerald-600'
                : 'bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 text-slate-600 dark:text-emerald-100 hover:border-[#063a23]'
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
          description="Try clearing the search filter or check back when instructors publish new study notes."
          icon={<BookOpen className="w-6 h-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleDocs.map((doc) => (
            <Card key={doc.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="teal">{doc.docType}</Badge>
                  {doc.webViewOnly && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                      <Lock className="w-3 h-3 text-[#ea580c]" />
                      Web View Only
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f0faf5] dark:bg-[#082419] text-[#0c462e] dark:text-amber-300 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {doc.title}
                    </h2>
                    {doc.courseTitle && (
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 mt-0.5">
                        {doc.courseTitle}
                      </p>
                    )}
                  </div>
                </div>

                {doc.description && (
                  <p className="text-xs text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                    {doc.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-emerald-900 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">
                  {doc.uploaderName ?? CONTENT_CONFIG.brandShort}
                </span>
                <Button size="sm" variant="navy" onClick={() => setActiveDoc(doc)}>
                  <Eye className="w-3.5 h-3.5" />
                  <span>View in Web</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SecureDocumentModal document={activeDoc} onClose={() => setActiveDoc(null)} />
    </div>
  );
};
