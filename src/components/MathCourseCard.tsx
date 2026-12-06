import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { CourseDTO } from '@shared/types/domain';
import { buildAcademyWhatsAppLink, getCourseCatalogMeta } from '../config/academy';
import { CourseVisualSvg } from './posters/CourseVisualSvg';

interface MathCourseCardProps {
  course: CourseDTO;
}

export const MathCourseCard: React.FC<MathCourseCardProps> = ({ course }) => {
  const meta = getCourseCatalogMeta(course.slug);
  const feeDisplay =
    meta.feeLabel ??
    (course.priceInr > 0
      ? `₹${course.priceInr.toLocaleString('en-IN')}${course.priceUnit ?? ''}`
      : 'Contact us for fees');

  const chips = [meta.ageRange, meta.modeLabel, meta.formatLabel];

  const whatsappLink = buildAcademyWhatsAppLink(
    `Hello D2 Learning Root Academy! I would like to enquire about the ${course.title} course.`
  );

  return (
    <article
      className={`rounded-3xl border-2 ${meta.accentBorderClass} bg-white dark:bg-[#071e15] shadow-[0_6px_22px_rgba(23,35,71,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col overflow-hidden`}
    >
      <div className="p-4 pb-0">
        <CourseVisualSvg
          kind={meta.sampleVisual}
          accentHex={meta.accentHex}
          className="rounded-2xl"
        />
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${meta.accentBgClass} ${meta.accentTextClass}`}
          >
            {meta.group}
          </span>
          {meta.posterTag && (
            <span className="text-[11px] font-bold text-slate-500 dark:text-emerald-200/80">
              {meta.posterTag}
            </span>
          )}
        </div>

        <h3 className="font-display text-xl font-bold text-[#172347] dark:text-white leading-snug">
          <Link to={`/courses/${course.slug}`} className="hover:underline">
            {course.title}
          </Link>
        </h3>

        <p className="text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed line-clamp-2">
          {course.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {chips.map((chip) => (
            <span
              key={chip}
              className="px-2.5 py-1 rounded-lg bg-[#FFFDF7] dark:bg-[#082419] border border-slate-200 dark:border-emerald-900 text-[11px] font-bold text-[#172347] dark:text-emerald-100"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-emerald-900 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500 dark:text-emerald-200/75">Fee</span>
            <span className="font-extrabold text-[#172347] dark:text-amber-300">
              {feeDisplay}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/courses/${course.slug}`}
              className="flex-1 min-h-11 px-3.5 py-2 rounded-xl bg-[#172347] hover:bg-[#223466] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Learn More</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="min-h-11 px-3.5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#236327] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
