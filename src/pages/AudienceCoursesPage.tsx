import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap } from 'lucide-react';
import type { CourseAudience, CourseDTO, PaginatedResponse } from '@shared/types/domain';
import { api } from '../lib/api';
import { CONTENT_CONFIG } from '../config/content';
import { PageMeta } from '../components/PageMeta';
import { ReferenceCourseCard } from '../components/ReferenceCourseCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { SearchInput } from '../components/ui/SearchInput';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import type { PublicOutletContext } from '../layouts/PublicLayout';

interface AudienceCoursesPageProps {
  audience: CourseAudience;
}

export const AudienceCoursesPage: React.FC<AudienceCoursesPageProps> = ({ audience }) => {
  const outlet = useOutletContext<PublicOutletContext>();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');

  const isStudents = audience === 'students';
  const title = isStudents
    ? CONTENT_CONFIG.audienceStudentsLabel
    : CONTENT_CONFIG.audienceProfessionalsLabel;

  const { data, isLoading } = useQuery({
    queryKey: ['courses', 'audience', audience, search],
    queryFn: () => {
      const qs = new URLSearchParams({ audience, status: 'published', limit: '50' });
      if (search.trim()) qs.set('search', search.trim());
      return api.get<PaginatedResponse<CourseDTO>>(`/courses?${qs.toString()}`);
    },
  });

  const courses = data?.data ?? [];
  const levels = ['ALL', ...Array.from(new Set(courses.map((c) => c.levelCode ?? 'LEVEL_1')))];
  const filtered =
    levelFilter === 'ALL'
      ? courses
      : courses.filter((c) => (c.levelCode ?? 'LEVEL_1') === levelFilter);

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageMeta
        title={title}
        description={`Browse ${title} programs with live mentors, structured weekly modules, and project labs.`}
      />

      <Card className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <Badge tone={isStudents ? 'teal' : 'purple'}>
            {isStudents ? 'Foundations & Guided Tracks' : 'Career & System Architecture'}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/80">
            {isStudents
              ? 'Structured mentor-led cohorts and 1-on-1 foundation paths designed for school and college learners.'
              : 'Deep production systems, cloud architecture, and applied AI cohorts tailored for working engineers.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter courses..."
            className="sm:w-64"
          />
          <Button variant="coral" onClick={() => outlet.openRegistration()}>
            Register Interest
          </Button>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {levels.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              levelFilter === lvl
                ? 'bg-[#063a23] text-white dark:bg-emerald-600'
                : 'bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 text-slate-600 dark:text-emerald-100 hover:border-[#063a23]'
            }`}
          >
            {lvl === 'ALL' ? 'All Levels' : lvl}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No courses match your filters"
          description="Try selecting a different level or clearing the search box."
          icon={<GraduationCap className="w-6 h-6" />}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setLevelFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course, idx) => (
            <ReferenceCourseCard
              key={course.id}
              course={course}
              index={idx}
              onRegisterClick={(c) => outlet.openRegistration(c.id, c.levelCode)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
