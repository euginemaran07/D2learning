import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FileText, Search } from 'lucide-react';
import type {
  CourseDTO,
  PaginatedResponse,
  ProgramDTO,
  ResourceDTO,
} from '@shared/types/domain';
import { api } from '../../lib/api';
import { formatInr } from '../../lib/format';
import { Dialog } from '../../components/ui/Dialog';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const qParam = encodeURIComponent(query.trim());

  const { data: courses } = useQuery({
    queryKey: ['search', 'courses', query],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>(`/courses?limit=4&search=${qParam}`),
    enabled: open,
  });

  const { data: programs } = useQuery({
    queryKey: ['search', 'programs', query],
    queryFn: () =>
      api.get<PaginatedResponse<ProgramDTO>>(`/programs?limit=3&search=${qParam}`),
    enabled: open,
  });

  const { data: resources } = useQuery({
    queryKey: ['search', 'resources', query],
    queryFn: () =>
      api.get<PaginatedResponse<ResourceDTO>>(`/resources?limit=4&search=${qParam}`),
    enabled: open,
  });

  const courseList = courses?.data ?? [];
  const programList = programs?.data ?? [];
  const resourceList = resources?.data ?? [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Search D2 Learning"
      subtitle="Courses · Programs · Study Vault"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent-primary)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search academy catalog"
            placeholder="Search Python, AI, IoT, Calculus, or React..."
            className="w-full min-h-11 rounded-xl border border-[var(--border-default)] bg-[var(--surface-subtle)] pl-10 pr-4 py-2.5 text-base md:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
          />
        </div>

        {courseList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Courses
            </h3>
            <div className="space-y-1.5">
              {courseList.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    navigate(`/courses/${c.slug}`);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[var(--surface-tint)] text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{c.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {c.category} · {c.durationLabel} · {c.instructorName}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[var(--accent-primary)] tabular-nums shrink-0 ml-3">
                    {formatInr(c.priceInr, c.isFree)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {programList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Programs
            </h3>
            <div className="space-y-1.5">
              {programList.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    navigate('/programs');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[var(--surface-tint)] text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{p.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {p.duration} · {p.curriculumSummary}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {resourceList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Study Resources
            </h3>
            <div className="space-y-1.5">
              {resourceList.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    navigate('/resources');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[var(--surface-tint)] text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{r.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {r.domain} · {r.formatLabel}
                    </p>
                  </div>
                  <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {courseList.length === 0 && programList.length === 0 && resourceList.length === 0 && (
          <p className="text-center text-sm text-[var(--text-muted)] py-8">
            No matching catalog entries found for “{query}”.
          </p>
        )}
      </div>
    </Dialog>
  );
};
