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
    border: 'border-[#063a23] dark:border-emerald-700',
    circle: 'bg-emerald-500/10',
    pill: 'bg-[#063a23] text-white dark:bg-emerald-600',
    button:
      'bg-[#063a23] hover:bg-emerald-900 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500',
  },
  {
    border: 'border-[#ea580c] dark:border-orange-700',
    circle: 'bg-orange-500/10',
    pill: 'bg-[#ea580c] text-white',
    button: 'bg-[#ea580c] hover:bg-[#c2410c] text-white',
  },
  {
    border: 'border-teal-700 dark:border-teal-600',
    circle: 'bg-teal-500/10',
    pill: 'bg-teal-700 text-white',
    button: 'bg-teal-700 hover:bg-teal-800 text-white',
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
      className={`relative rounded-3xl border-[3px] ${accent.border} bg-white dark:bg-[#071e15] p-5 shadow-[0_4px_18px_rgba(6,58,35,0.06)] flex flex-col h-full overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full ${accent.circle}`}
      />

      <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 dark:bg-[#082419] mb-4 shrink-0">
        <ResilientImage
          src={course.imageUrl}
          alt={course.title}
          className="w-full h-full object-cover"
        />
        <span
          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold shadow-xs ${accent.pill}`}
        >
          {course.targetAudience ?? course.level}
        </span>
      </div>

      <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
        {course.title}
      </h3>
      <p className="text-xs text-slate-600 dark:text-emerald-100/75 mt-1.5 line-clamp-2 leading-relaxed">
        {course.description}
      </p>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-emerald-900/70 space-y-2.5 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/70">
          FOUNDATION HIGHLIGHTS:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {highlights.map((topic, idx) => (
            <div
              key={`${course.id}-hl-${idx}`}
              className="flex items-center gap-1.5 rounded-xl bg-[#f0faf5] dark:bg-[#082419] border border-emerald-100 dark:border-emerald-900 px-2.5 py-2 text-[11px] font-semibold text-[#0c462e] dark:text-emerald-100 min-w-0"
            >
              <CheckCircle2
                className="w-3.5 h-3.5 text-[#ea580c] shrink-0"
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
            className="w-full min-h-10 rounded-xl px-4 py-2 text-xs font-bold text-[#0c462e] dark:text-emerald-100 bg-[#f0faf5] dark:bg-[#082419] hover:bg-emerald-100/80 dark:hover:bg-emerald-950 transition-colors"
          >
            Register Interest
          </button>
        )}
      </div>
    </article>
  );
};
