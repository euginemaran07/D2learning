import React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CourseDTO } from '@shared/types/domain';
import { api } from '../lib/api';
import { ACADEMY_CONFIG } from '../config/academy';
import { PageMeta } from '../components/PageMeta';
import { KidsCoursesCatalog } from '../components/KidsCoursesCatalog';

interface CoursesPageProps {
  canonicalPath?: string;
}

export const CoursesPage: React.FC<CoursesPageProps> = () => {
  const { data: courses = [], isLoading } = useQuery<CourseDTO[]>({
    queryKey: ['public-courses-kids'],
    queryFn: async () => {
      const res = await api.get<{ data: CourseDTO[] }>('/courses?audience=students&limit=50');
      return res.data;
    },
  });

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d] pb-20">
      <PageMeta
        title={`Courses for Kids — Abacus, Vedic Maths, Rubik's Cube & Phonics | ${ACADEMY_CONFIG.names.primary}`}
        description="Explore D2 Learning Root Academy courses for kids aged 6–15: Abacus, Vedic Maths, Finger Math, US Curriculum Math, Rubik's Cube, Jolly Phonics, Grammar, Tamil, Hindi & Handwriting."
      />

      <section className="math-grid-bg border-b border-amber-200/70 dark:border-emerald-900 pt-10 pb-10 sm:pt-14 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#172347] dark:text-white leading-tight">
            Courses for Kids (Ages 6–15)
          </h1>
          <p className="text-base sm:text-lg text-slate-700 dark:text-emerald-100/85">
            Online &amp; offline · Group &amp; one-on-one · English &amp; Tamil
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
        <KidsCoursesCatalog courses={courses} isLoading={isLoading} />
      </section>
    </div>
  );
};
