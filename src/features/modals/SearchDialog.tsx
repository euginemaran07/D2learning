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
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>(`/courses?limit=4&search=${qParam}`),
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
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-700 dark:text-emerald-300" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search academy catalog"
            placeholder="Search Python, AI, IoT, Calculus, or React..."
            className="w-full rounded-xl border border-slate-200 dark:border-emerald-800 bg-slate-50 dark:bg-[#051a11] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {courseList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mb-2">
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
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/40 text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {c.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                      {c.category} · {c.durationLabel} · {c.instructorName}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[#063a23] dark:text-emerald-300 tabular-nums shrink-0 ml-3">
                    {formatInr(c.priceInr, c.isFree)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {programList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mb-2">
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
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-950/30 text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                      {p.duration} · {p.curriculumSummary}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#ea580c] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {resourceList.length > 0 && (
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mb-2">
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
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-emerald-900/40 text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                      {r.domain} · {r.formatLabel}
                    </p>
                  </div>
                  <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {courseList.length === 0 &&
          programList.length === 0 &&
          resourceList.length === 0 && (
            <p className="text-center text-sm text-slate-500 dark:text-emerald-200/70 py-8">
              No matching catalog entries found for “{query}”.
            </p>
          )}
      </div>
    </Dialog>
  );
};
