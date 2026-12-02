import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react';
import {
  COURSES_DATA,
  PROGRAMS_DATA,
  RESOURCES_DATA,
} from '../data/academyData';
import {
  CourseItem,
  LearnerUser,
  MentorProfile,
  PageRoute,
  ProgramTrack,
  ResourceItem,
} from '../types';
import { ResilientImage } from './ResilientImage';

export function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/* 1. Global Search Modal */
interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectCourse: (course: CourseItem) => void;
  onSelectProgram: (program: ProgramTrack) => void;
  onSelectResource: (resource: ResourceItem) => void;
  onNavigate: (page: PageRoute) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectCourse,
  onSelectProgram,
  onSelectResource,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        courses: COURSES_DATA.slice(0, 3),
        programs: PROGRAMS_DATA.slice(0, 2),
        resources: RESOURCES_DATA.slice(0, 3),
      };
    }
    return {
      courses: COURSES_DATA.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      ).slice(0, 4),
      programs: PROGRAMS_DATA.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
      ).slice(0, 3),
      resources: RESOURCES_DATA.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.domain.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-5 h-5 text-emerald-700 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, learning programs, cheat sheets, or skills..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {results.courses.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Courses
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('courses');
                    onClose();
                  }}
                  className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                >
                  Browse All Courses
                </button>
              </div>
              <div className="space-y-1.5">
                {results.courses.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      onSelectCourse(course);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#f3fbf6] text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{course.title}</p>
                      <p className="text-xs text-slate-500">
                        {course.category} · {course.durationLabel} · {course.instructor}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#0a3826] tabular-nums shrink-0 ml-3">
                      {course.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.programs.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Learning Programs
              </h3>
              <div className="space-y-1.5">
                {results.programs.map((program) => (
                  <button
                    key={program.id}
                    type="button"
                    onClick={() => {
                      onSelectProgram(program);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#fff7ee] text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{program.title}</p>
                      <p className="text-xs text-slate-500">
                        {program.duration} · {program.curriculumSummary}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#f07412] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.resources.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Resources &amp; Study Guides
              </h3>
              <div className="space-y-1.5">
                {results.resources.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      onSelectResource(res);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{res.title}</p>
                      <p className="text-xs text-slate-500">
                        {res.domain} · {res.formatLabel}
                      </p>
                    </div>
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.courses.length === 0 &&
            results.programs.length === 0 &&
            results.resources.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500">
                No matching items found for “{query}”. Try searching for Python, AI, IoT, or Calculus.
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

/* 2. Course Detail & Enrollment Modal */
interface CourseModalProps {
  course: CourseItem | null;
  enrolledIds: string[];
  onClose: () => void;
  onEnrollSuccess: (courseId: string, courseTitle: string) => void;
}

export const CourseModal: React.FC<CourseModalProps> = ({
  course,
  enrolledIds,
  onClose,
  onEnrollSuccess,
}) => {
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [batch, setBatch] = useState('Weekend Live Cohort');

  if (!course) return null;

  const isEnrolled = enrolledIds.includes(course.id);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onEnrollSuccess(course.id, course.title);
    setShowEnrollForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 sm:h-56 shrink-0">
          <ResilientImage
            src={course.image}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-slate-800 hover:bg-white flex items-center justify-center shadow-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs font-semibold text-amber-300 mb-1">
              {course.category} · {course.level} · {course.durationLabel}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
              {course.title}
            </h3>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#05623e] font-bold text-sm flex items-center justify-center">
                {course.instructorInitials}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{course.instructor}</p>
                <p className="text-xs text-slate-500">{course.instructorRole}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {course.rating} ({course.reviewCount})
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                {course.lessonsLabel}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                Curriculum Modules
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {course.syllabus.map((mod) => (
                  <li key={mod} className="flex items-start gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#f3fbf6] rounded-2xl p-4 border border-emerald-100">
              <h4 className="text-xs font-bold text-[#0a3826] uppercase tracking-wider mb-3">
                Learning Outcomes
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {course.outcomes.map((out) => (
                  <li key={out} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {showEnrollForm && !isEnrolled && (
            <form
              onSubmit={handleConfirm}
              className="bg-orange-50/60 border border-orange-200 rounded-2xl p-5 space-y-3"
            >
              <h4 className="text-sm font-bold text-slate-900">
                Complete Course Seat Reservation
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-700"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-700"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-700"
                >
                  <option>Weekend Live Cohort</option>
                  <option>Weekday Evening Cohort</option>
                  <option>Self-Paced + Weekly Mentor Sync</option>
                </select>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0a3826] hover:bg-[#06261a] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Confirm Seat ({course.price})
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="tabular-nums">
            {course.originalPrice && (
              <span className="text-xs text-slate-400 line-through mr-2">
                {course.originalPrice}
              </span>
            )}
            <span className="text-xl font-extrabold text-[#0a3826]">{course.price}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                triggerTextDownload(
                  `${course.id}-syllabus.txt`,
                  `D2 LEARNING ROOT ACADEMY - COURSE SYLLABUS\nCourse: ${course.title}\nInstructor: ${course.instructor}\nDuration: ${course.durationLabel}\n\nModules:\n${course.syllabus.join('\n')}\n\nOutcomes:\n${course.outcomes.join('\n')}`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Syllabus</span>
            </button>

            {isEnrolled ? (
              <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-100 text-[#05623e] text-xs font-bold">
                <Check className="w-4 h-4" />
                Enrolled in Cohort
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowEnrollForm(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f07412] hover:bg-[#d86208] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <span>Reserve Seat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. Program Curriculum Modal */
interface ProgramModalProps {
  program: ProgramTrack | null;
  onClose: () => void;
  onExploreCourses: (category: ProgramTrack['categoryFilter']) => void;
  onBookCounseling: () => void;
}

export const ProgramModal: React.FC<ProgramModalProps> = ({
  program,
  onClose,
  onExploreCourses,
  onBookCounseling,
}) => {
  if (!program) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0b3d2c] text-white p-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1">
              {program.badge} · {program.duration}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold">{program.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close program modal"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">{program.summary}</p>

          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Structured Pathway Milestones
            </h4>
            <div className="space-y-3">
              {program.milestones.map((m) => (
                <div
                  key={m.phase}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="text-xs font-bold text-emerald-800 mb-1">{m.phase}</div>
                  <div className="text-sm font-bold text-slate-900">{m.title}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.details}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#f4fbf7] border border-emerald-100 rounded-2xl p-4">
            <h4 className="text-xs font-bold text-[#0b3d2c] uppercase tracking-wider mb-2.5">
              Track Deliverables
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {program.deliverables.map((d) => (
                <div key={d} className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Award className="w-4 h-4 text-[#f07412] shrink-0" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              triggerTextDownload(
                `${program.id}-brochure.txt`,
                `D2 LEARNING ROOT ACADEMY - PROGRAM TRACK\nTrack: ${program.title}\nDuration: ${program.duration}\nLevel: ${program.level}\n\nMilestones:\n${program.milestones
                  .map((m) => `${m.phase}: ${m.title} - ${m.details}`)
                  .join('\n')}`
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Track Brochure
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookCounseling();
              }}
              className="px-4 py-2.5 rounded-xl border border-emerald-800 text-emerald-900 hover:bg-emerald-50 text-xs font-bold cursor-pointer"
            >
              Talk to Advisor
            </button>
            <button
              type="button"
              onClick={() => {
                onExploreCourses(program.categoryFilter);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#f07412] hover:bg-[#d86208] text-white text-xs font-bold cursor-pointer"
            >
              <span>View Track Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 4. Resource Viewer & Download Modal */
interface ResourceModalProps {
  resource: ResourceItem | null;
  onClose: () => void;
  onDownload: (resource: ResourceItem) => void;
}

export const ResourceModal: React.FC<ResourceModalProps> = ({
  resource,
  onClose,
  onDownload,
}) => {
  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B3B2C] text-white p-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1">
              {resource.domain} · {resource.formatLabel}
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
              {resource.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resource viewer"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">{resource.summary}</p>

          <div className="space-y-3">
            {resource.previewSections.map((sec) => (
              <div
                key={sec.heading}
                className="p-4 rounded-2xl bg-[#f4fbf7] border border-emerald-100"
              >
                <h4 className="text-sm font-bold text-[#0B3B2C] mb-1.5">{sec.heading}</h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{sec.content}</p>
              </div>
            ))}
          </div>

          {resource.codeSnippet && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Included Reference Snippet
              </h4>
              <pre className="bg-slate-900 text-emerald-200 rounded-2xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{resource.codeSnippet}</code>
              </pre>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500 tabular-nums">
            {resource.downloadsLabel} downloads · Rating {resource.rating}/5.0
          </span>
          <button
            type="button"
            onClick={() => onDownload(resource)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#d86208] text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Full Study Pack</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* 5. Mentor Counseling & Call Booking Modal */
interface CounselingModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmBooking: (details: string) => void;
}

export const CounselingModal: React.FC<CounselingModalProps> = ({
  open,
  onClose,
  onConfirmBooking,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [track, setTrack] = useState('Full-Stack Software Engineering');
  const [slot, setSlot] = useState('Tomorrow · 5:00 PM IST');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
    onConfirmBooking(`Mentor counseling call confirmed for ${name} (${slot}).`);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setPhone('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#063a23] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-extrabold">Schedule Free Mentor Call</h3>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  Counseling Session Reserved
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  An advisor from the <strong>{track}</strong> faculty will call you at{' '}
                  <strong className="tabular-nums">+91 {phone}</strong> on{' '}
                  <strong>{slot}</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-xl bg-[#063a23] text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Get a complimentary 20-minute 1-on-1 roadmap review with an industry practitioner.
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya Verma"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Phone / WhatsApp (+91)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Learning Track
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                >
                  {PROGRAMS_DATA.map((p) => (
                    <option key={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Time Slot
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                >
                  <option>Today · 6:30 PM IST</option>
                  <option>Tomorrow · 11:00 AM IST</option>
                  <option>Tomorrow · 5:00 PM IST</option>
                  <option>Saturday · 10:30 AM IST</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#f07412] hover:bg-[#d86208] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                Confirm Free Mentor Call
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* 6. Login / Learner Portal Modal */
interface LoginModalProps {
  open: boolean;
  user: LearnerUser | null;
  enrolledIds: string[];
  onClose: () => void;
  onLogin: (user: LearnerUser) => void;
  onLogout: () => void;
  onNavigate: (page: PageRoute) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  open,
  user,
  enrolledIds,
  onClose,
  onLogin,
  onLogout,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState('Full-Stack Software Engineering');

  if (!open) return null;

  const enrolledCourses = COURSES_DATA.filter((c) => enrolledIds.includes(c.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onLogin({
      name: name.trim() || email.split('@')[0] || 'Learner',
      email: email.trim(),
      track,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0a3826] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-extrabold">
              {user ? 'Learner Portal' : 'Student Sign In'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {user ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f3fbf6] border border-emerald-100">
                <div className="w-11 h-11 rounded-full bg-[#0a3826] text-white font-bold flex items-center justify-center">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Your Enrolled Courses ({enrolledCourses.length})
                </h4>
                {enrolledCourses.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                    No active seats reserved yet. Explore our course catalog to begin.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {enrolledCourses.map((c) => (
                      <li
                        key={c.id}
                        className="p-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-between"
                      >
                        <span>{c.title}</span>
                        <span className="text-emerald-700 font-bold">Active</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('courses');
                    onClose();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#0a3826] text-white text-xs font-bold cursor-pointer"
                >
                  Browse Courses
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-600">
                Sign in to access your D2 Learning cohorts, project submissions, and saved study guides.
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Mehta"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="learner@d2learning.in"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Track</label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                >
                  {PROGRAMS_DATA.map((p) => (
                    <option key={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#f07412] hover:bg-[#d86208] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                Access Learner Portal
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* 7. Watch Intro / Academy Tour Modal */
interface IntroModalProps {
  open: boolean;
  onClose: () => void;
  onExploreCourses: () => void;
}

export const IntroModal: React.FC<IntroModalProps> = ({
  open,
  onClose,
  onExploreCourses,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#063a23] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-extrabold">Inside D2 Learning Root Academy</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close intro modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#f0faf5] border border-emerald-100">
              <div className="text-xs font-extrabold text-emerald-800 mb-1">01. Learn Roots</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Master core first principles in programming, mathematics, electronics, and AI without rote memorization.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#fff7ee] border border-amber-100">
              <div className="text-xs font-extrabold text-amber-800 mb-1">02. Practice Labs</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Build inside cloud sandboxes and physical microcontroller kits with weekly pull-request reviews.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#f0f9f9] border border-teal-100">
              <div className="text-xs font-extrabold text-teal-800 mb-1">03. Grow Careers</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Graduate with verified GitHub capstones, mock interview scorecards, and direct hiring referrals.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onExploreCourses();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063a23] text-white text-xs font-bold cursor-pointer"
            >
              <span>Explore Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 8. Mentor Profile Modal */
interface MentorModalProps {
  mentor: MentorProfile | null;
  onClose: () => void;
  onBookCall: () => void;
}

export const MentorModal: React.FC<MentorModalProps> = ({
  mentor,
  onClose,
  onBookCall,
}) => {
  if (!mentor) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#053d2f] text-white p-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-xl font-extrabold text-amber-300">
              {mentor.initials}
            </div>
            <div>
              <h3 className="text-xl font-extrabold">{mentor.name}</h3>
              <p className="text-xs text-emerald-200 mt-0.5">{mentor.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mentor profile"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">{mentor.bio}</p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400 font-semibold">Experience</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">{mentor.experienceYears}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400 font-semibold">Learners Mentored</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">{mentor.studentsMentored}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#f4fbf7] border border-emerald-100 text-xs space-y-1.5">
            <div>
              <span className="font-bold text-emerald-900">Core Stack: </span>
              <span className="text-slate-700">{mentor.coreSkills}</span>
            </div>
            <div>
              <span className="font-bold text-emerald-900">Live Office Hours: </span>
              <span className="text-slate-700">{mentor.officeHours}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookCall();
            }}
            className="w-full py-3 rounded-xl bg-[#ea580c] hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
          >
            Book 1-on-1 Advisory Session
          </button>
        </div>
      </div>
    </div>
  );
};

/* 9. Custom Resource Request Modal */
interface ResourceRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (topic: string) => void;
}

export const ResourceRequestModal: React.FC<ResourceRequestModalProps> = ({
  open,
  onClose,
  onSubmitted,
}) => {
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('PDF Study Guide');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onSubmitted(topic.trim());
    setTopic('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B3B2C] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-base font-extrabold">Request Custom Study Material</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Topic or Course Module
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. FreeRTOS Interrupt Priority Cheatsheet"
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preferred Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
            >
              <option>PDF Study Guide</option>
              <option>GitHub Code Starter Repo</option>
              <option>Interactive Jupyter Notebook</option>
              <option>Solved Practice Problem Bank</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Additional Context (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe exam syllabus or engineering concept you need covered..."
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#d86208] text-white text-sm font-bold cursor-pointer"
          >
            Submit to Curriculum Faculty
          </button>
        </form>
      </div>
    </div>
  );
};

/* 10. Campus Directions Modal */
interface CampusMapModalProps {
  open: boolean;
  onClose: () => void;
}

export const CampusMapModal: React.FC<CampusMapModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#053b2a] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-400" />
            <h3 className="text-base font-extrabold">Nexus Learning Campus · Bengaluru</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directions modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs text-slate-600">
          <div className="rounded-2xl bg-[#f0faf5] border border-emerald-200 p-5 space-y-2">
            <p className="text-sm font-bold text-[#053b2a]">
              #42, Knowledge Park, Tech Innovation Hub
            </p>
            <p>Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103, India</p>
            <p className="text-emerald-800 font-semibold pt-1">
              Nearest Metro Transit: Bellandur Gate / Ecospace Shuttle Stop (4 min walk)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-orange-500" /> Front Desk
              </div>
              <div className="mt-1 tabular-nums">+91 98765 43210</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-orange-500" /> Campus Visits
              </div>
              <div className="mt-1">support@d2learning.in</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#053b2a] text-white font-bold cursor-pointer"
          >
            Close Directions
          </button>
        </div>
      </div>
    </div>
  );
};
