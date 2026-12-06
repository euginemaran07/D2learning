import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CourseDTO } from '@shared/types/domain';
import { ResilientImage } from './ResilientImage';

interface ReferenceCourseCardProps {
  course: CourseDTO;
  index: number;
  onRegisterClick?: (course: CourseDTO) => void;
}

const ACCENTS = [
  {
    border: 'border-[var(--border-strong)]',
    circle: 'bg-[var(--surface-tint)]',
    pill: 'bg-[var(--accent-primary)] text-white',
    button: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white',
  },
  {
    border: 'border-[var(--border-default)]',
    circle: 'bg-[var(--surface-tint-hover)]',
    pill: 'bg-[var(--accent-secondary)] text-white',
    button: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white',
  },
  {
    border: 'border-[var(--border-strong)]',
    circle: 'bg-[var(--surface-tint)]',
    pill: 'bg-[var(--accent-primary)] text-white',
    button: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white',
  },
];

export const ReferenceCourseCard: React.FC<ReferenceCourseCardProps> = ({
  course,
  index,
  onRegisterClick,
}) => {
  const accent = ACCENTS[index % ACCENTS.length]!;
  const highlights = course.syllabus.slice(0, 4);

  return (
    <article
      className={`relative rounded-3xl border-[3px] ${accent.border} bg-[var(--surface-card)] p-5 shadow-[var(--shadow-card)] flex flex-col h-full overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full ${accent.circle}`}
      />

      <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-[var(--surface-tint)] mb-4 shrink-0">
        <ResilientImage
          src={course.imageUrl}
          alt={course.title}
          className="w-full h-full object-cover"
        />
        <span
          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold shadow-[var(--shadow-card)] ${accent.pill}`}
        >
          {course.targetAudience ?? course.level}
        </span>
      </div>

      <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
        {course.title}
      </h3>
      <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-2 leading-relaxed">
        {course.description}
      </p>

      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-2.5 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          FOUNDATION HIGHLIGHTS:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {highlights.map((topic, idx) => (
            <div
              key={`${course.id}-hl-${idx}`}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] px-2.5 py-2 text-[11px] font-semibold text-[var(--text-primary)] min-w-0"
            >
              <CheckCircle2
                className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate" title={topic}>
                {topic}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-2 flex flex-col gap-2">
        <Link
          to={`/courses/${course.slug}`}
          className={`w-full min-h-11 rounded-xl px-4 py-2.5 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${accent.button}`}
        >
          <span>Learn More</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        {onRegisterClick && (
          <button
            type="button"
            onClick={() => onRegisterClick(course)}
            className="w-full min-h-10 rounded-xl px-4 py-2 text-xs font-bold text-[var(--text-primary)] bg-[var(--surface-tint)] hover:bg-[var(--surface-tint-hover)] border border-[var(--border-subtle)] transition-colors"
          >
            Register Interest
          </button>
        )}
      </div>
    </article>
  );
};
