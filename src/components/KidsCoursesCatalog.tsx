import React, { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { CourseDTO } from '@shared/types/domain';
import { COURSE_CATALOG_META, type CourseGroup } from '../config/academy';
import { CardGridSkeleton } from './ui/Skeleton';

const CARD_IMAGE_SIZES =
  '(max-width: 767px) calc(100vw - 2rem), (max-width: 1023px) calc(50vw - 3rem), 400px';
const RESPONSIVE_WEBP_PATTERN = /-(480w|800w|1200w)\.webp$/;

type KidsGroupKey = Exclude<CourseGroup, 'Teacher Training'>;

const KIDS_GROUP_SECTIONS: { key: KidsGroupKey; heading: string }[] = [
  { key: 'Math', heading: 'Math' },
  { key: 'Language', heading: 'Languages' },
  { key: 'Brain Games', heading: 'Brain Games' },
];

function resolveKidsGroup(course: CourseDTO): KidsGroupKey {
  const catalogMeta = COURSE_CATALOG_META[course.slug];
  if (
    catalogMeta &&
    (catalogMeta.group === 'Math' ||
      catalogMeta.group === 'Language' ||
      catalogMeta.group === 'Brain Games')
  ) {
    return catalogMeta.group;
  }
  if (course.category === 'Language') return 'Language';
  if (course.category === 'Brain Games') return 'Brain Games';
  return 'Math';
}

function resolveAgeRange(course: CourseDTO): string | null {
  const catalogMeta = COURSE_CATALOG_META[course.slug];
  const age = catalogMeta?.ageRange ?? course.levelCode;
  return age && age.trim().length > 0 ? age.trim() : null;
}

function resolveCourseImage(course: CourseDTO): {
  rawSrc: string;
  webpBase: string | null;
  alt: string;
} {
  const catalogMeta = COURSE_CATALOG_META[course.slug];
  const rawSrc = catalogMeta?.image?.trim() || `/images/courses/${course.slug}.jpg`;
  const webpBase = RESPONSIVE_WEBP_PATTERN.test(rawSrc)
    ? rawSrc.replace(RESPONSIVE_WEBP_PATTERN, '')
    : null;
  const alt = catalogMeta?.imageAlt?.trim() || `${course.title} learning materials`;
  return { rawSrc, webpBase, alt };
}

interface KidsCourseCardProps {
  course: CourseDTO;
}

export const KidsCourseCard: React.FC<KidsCourseCardProps> = ({ course }) => {
  const ageRange = resolveAgeRange(course);
  const { rawSrc, webpBase, alt } = resolveCourseImage(course);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = failedSrc === rawSrc;

  return (
    <article
      data-course-slug={course.slug}
      className="h-full rounded-2xl overflow-hidden bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 flex flex-col shadow-2xs"
    >
      <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F5F1E8] dark:bg-[#0b261b]">
        {hasError ? (
          <div
            data-testid="course-image-placeholder"
            role="img"
            aria-label={alt}
            className="w-full h-full flex items-center justify-center text-slate-400 dark:text-emerald-300/45"
          >
            <BookOpen className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
          </div>
        ) : webpBase ? (
          <picture>
            <source
              type="image/webp"
              srcSet={`${webpBase}-480w.webp 480w, ${webpBase}-800w.webp 800w, ${webpBase}-1200w.webp 1200w`}
              sizes={CARD_IMAGE_SIZES}
            />
            <img
              src={`${webpBase}.jpg`}
              alt={alt}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              onError={() => setFailedSrc(rawSrc)}
              className="w-full h-full object-cover dark:brightness-[0.94]"
            />
          </picture>
        ) : (
          <img
            src={rawSrc}
            alt={alt}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(rawSrc)}
            className="w-full h-full object-cover dark:brightness-[0.94]"
          />
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h4 className="font-display text-xl font-bold text-[#172347] dark:text-white leading-snug">
            {course.title}
          </h4>
          <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
            {course.description}
          </p>
        </div>

        {ageRange && (
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF9E6] dark:bg-amber-950/50 border border-[#F8B91E]/75 text-[#172347] dark:text-amber-200 text-xs font-bold">
              {ageRange}
            </span>
          </div>
        )}
      </div>
    </article>
  );
};

interface KidsCoursesCatalogProps {
  courses: CourseDTO[];
  isLoading?: boolean;
}

export const KidsCoursesCatalog: React.FC<KidsCoursesCatalogProps> = ({
  courses,
  isLoading = false,
}) => {
  const groupedCourses = useMemo(() => {
    const groups: Record<KidsGroupKey, CourseDTO[]> = {
      Math: [],
      Language: [],
      'Brain Games': [],
    };
    for (const course of courses) {
      groups[resolveKidsGroup(course)].push(course);
    }
    return groups;
  }, [courses]);

  if (isLoading) {
    return <CardGridSkeleton count={6} />;
  }

  return (
    <div className="space-y-10">
      {KIDS_GROUP_SECTIONS.map((section) => {
        const items = groupedCourses[section.key];
        if (items.length === 0) return null;

        return (
          <div key={section.key} className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#172347] dark:text-white pb-2 border-b-2 border-[#F8B91E]/60">
              {section.heading}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {items.map((course) => (
                <KidsCourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
