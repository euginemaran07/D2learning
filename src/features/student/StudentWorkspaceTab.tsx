import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileUp,
  Send,
} from 'lucide-react';
import type {
  AssignmentDTO,
  AttendanceDTO,
  CourseDTO,
  EnrollmentDTO,
  PaginatedResponse,
  ResourceDTO,
  SubmissionDTO,
} from '@shared/types/domain';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateShort, formatInr } from '../../lib/format';
import { statusTone } from '../portal/statusTone';
import { uploadPortalFile } from '../portal/uploadHelper';

export const StudentBrowseTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: coursesData } = useQuery({
    queryKey: ['student-browse-courses'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
  });

  const { data: enrollmentsData } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: () => api.get<PaginatedResponse<EnrollmentDTO>>('/enrollments?limit=50'),
  });

  const enrollMutation = useMutation({
    mutationFn: (courseId: string) => api.post('/enrollments', { courseId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['student-stats'] });
      showToast('Enrollment request submitted for review!');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const enrollmentsByCourse = new Map(
    (enrollmentsData?.data ?? []).map((e) => [e.courseId, e])
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {(coursesData?.data ?? []).map((course) => {
        const existing = enrollmentsByCourse.get(course.id);
        return (
          <article
            key={course.id}
            className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="emerald">{course.category}</Badge>
                <span className="text-xs font-extrabold text-orange-600 dark:text-orange-400">
                  {formatInr(course.priceInr, course.isFree)}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                {course.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-emerald-200/80 line-clamp-3">
                {course.description}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-emerald-300/70">
                {course.instructorName} · {course.durationLabel} · {course.level}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-emerald-900/70 flex items-center justify-between gap-2">
              {existing ? (
                <div className="flex items-center gap-2">
                  <Badge tone={statusTone(existing.status)}>{existing.status}</Badge>
                  <span className="text-xs text-slate-500">
                    {existing.progressPercent}% done
                  </span>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="accent"
                  className="w-full"
                  loading={enrollMutation.isPending}
                  onClick={() => enrollMutation.mutate(course.id)}
                >
                  Request Enrollment
                </Button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
};

export const StudentWorkspaceTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: enrollmentsData } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: () => api.get<PaginatedResponse<EnrollmentDTO>>('/enrollments?limit=50'),
  });

  const approvedCourses = (enrollmentsData?.data ?? []).filter(
    (e) => e.status === 'approved' || e.status === 'completed'
  );

  const [selectedCourseId, setSelectedCourseId] = useState('');
  useEffect(() => {
    if (!selectedCourseId && approvedCourses[0]) {
      setSelectedCourseId(approvedCourses[0].courseId);
    }
  }, [approvedCourses, selectedCourseId]);

  const activeEnrollment =
    approvedCourses.find((e) => e.courseId === selectedCourseId) ??
    approvedCourses[0] ??
    null;

  const { data: assignmentsData } = useQuery({
    queryKey: ['student-assignments', activeEnrollment?.courseId],
    queryFn: () =>
      api.get<PaginatedResponse<AssignmentDTO>>(
        `/assignments?courseId=${activeEnrollment?.courseId ?? ''}&limit=50`
      ),
    enabled: Boolean(activeEnrollment),
  });

  const { data: submissionsData } = useQuery({
    queryKey: ['student-submissions'],
    queryFn: () => api.get<PaginatedResponse<SubmissionDTO>>('/submissions?limit=100'),
    enabled: Boolean(activeEnrollment),
  });

  const { data: attendanceData } = useQuery({
    queryKey: ['student-attendance', activeEnrollment?.courseId],
    queryFn: () =>
      api.get<{ data: AttendanceDTO[] }>(
        `/attendance/me?courseId=${activeEnrollment?.courseId ?? ''}`
      ),
    enabled: Boolean(activeEnrollment),
  });

  const { data: resourcesData } = useQuery({
    queryKey: ['student-course-resources'],
    queryFn: () => api.get<PaginatedResponse<ResourceDTO>>('/resources?limit=100'),
    enabled: Boolean(activeEnrollment),
  });

  // Submit assignment modal
  const [submittingAssignment, setSubmittingAssignment] = useState<AssignmentDTO | null>(
    null
  );
  const [contentText, setContentText] = useState('');
  const [fileId, setFileId] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !submittingAssignment) return;
    setUploading(true);
    try {
      const uploaded = await uploadPortalFile(file, {
        visibility: 'enrolled',
        courseId: submittingAssignment.courseId,
      });
      setFileId(uploaded.id);
      setFileName(uploaded.originalName);
      showToast(`Attached ${uploaded.originalName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const submitWork = useMutation({
    mutationFn: () => {
      if (!submittingAssignment) throw new Error('No assignment selected');
      return api.post(`/assignments/${submittingAssignment.id}/submissions`, {
        contentText,
        fileId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-submissions'] });
      setSubmittingAssignment(null);
      setContentText('');
      setFileId(null);
      setFileName('');
      showToast('Assignment submitted!');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  if (approvedCourses.length === 0) {
    return (
      <EmptyState
        title="No active course workspace yet"
        description="Browse courses and submit an enrollment request. Once approved by admissions, your materials and assignments appear here."
        icon={<BookOpen className="w-6 h-6" />}
      />
    );
  }

  const courseMaterials = (resourcesData?.data ?? []).filter(
    (r) => r.courseId === activeEnrollment?.courseId
  );
  const subsByAssignment = new Map(
    (submissionsData?.data ?? []).map((s) => [s.assignmentId, s])
  );
  const attendanceRecords = attendanceData?.data ?? [];

  const attColumns: ColumnDef<AttendanceDTO>[] = [
    {
      key: 'markedAt',
      header: 'Marked Date',
      render: (a) => <span className="text-xs">{formatDateShort(a.markedAt)}</span>,
    },
    {
      key: 'session',
      header: 'Session ID',
      render: (a) => <span className="text-xs font-mono">{a.sessionId.slice(0, 8)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <Badge tone={statusTone(a.status)}>{a.status}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <label
            htmlFor="sw-course"
            className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300"
          >
            My Course
          </label>
          <Select
            id="sw-course"
            value={activeEnrollment?.courseId ?? ''}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-72"
          >
            {approvedCourses.map((e) => (
              <option key={e.id} value={e.courseId}>
                {e.courseTitle}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="emerald">{activeEnrollment?.progressPercent ?? 0}% Progress</Badge>
          <Badge tone={statusTone(activeEnrollment?.paymentStatus ?? 'pending')}>
            Fee: {activeEnrollment?.paymentStatus}
          </Badge>
        </div>
      </div>

      {/* Materials */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-emerald-300">
          Course Materials ({courseMaterials.length})
        </h3>
        {courseMaterials.length === 0 ? (
          <EmptyState
            title="No course-exclusive uploads yet"
            description="Public academy guides are also available under Resource Library."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courseMaterials.map((res) => (
              <div
                key={res.id}
                className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-sm text-slate-950 dark:text-white">{res.title}</p>
                  <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                    {res.formatLabel}
                  </p>
                </div>
                <a
                  href={`/api/v1/resources/${res.id}/download`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 px-3 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assignments & Grades */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-emerald-300 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4" />
          <span>Assignments & Grades</span>
        </h3>
        {(assignmentsData?.data ?? []).length === 0 ? (
          <EmptyState title="No assignments posted yet" description="Instructor tasks appear here." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(assignmentsData?.data ?? []).map((a) => {
              const sub = subsByAssignment.get(a.id);
              return (
                <div
                  key={a.id}
                  className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-slate-950 dark:text-white">{a.title}</h4>
                      <p className="text-xs text-slate-500">
                        Due {formatDateShort(a.dueDate)} · Max {a.maxPoints} pts
                      </p>
                    </div>
                    {sub ? (
                      <Badge tone={statusTone(sub.status)}>
                        {sub.status === 'graded'
                          ? `${sub.score}/${a.maxPoints}`
                          : 'Submitted'}
                      </Badge>
                    ) : (
                      <Badge tone="amber">Due</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-emerald-200/80">{a.description}</p>
                  {sub?.feedback && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 p-3 text-xs text-emerald-950 dark:text-emerald-100">
                      <strong>Mentor Feedback:</strong> {sub.feedback}
                    </div>
                  )}
                  <Button
                    size="sm"
                    variant={sub ? 'outline' : 'accent'}
                    onClick={() => {
                      setSubmittingAssignment(a);
                      setContentText(sub?.contentText ?? '');
                      setFileId(sub?.fileId ?? null);
                      setFileName(sub?.fileName ?? '');
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sub ? 'Update Submission' : 'Submit Work'}</span>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attendance */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Attendance Record ({attendanceRecords.length})</span>
        </h3>
        <Table
          data={attendanceRecords}
          columns={attColumns}
          rowKey={(a) => a.id}
          emptyState={
            <EmptyState
              title="No attendance marked yet"
              description="Live session attendance will appear once your instructor marks roll."
            />
          }
        />
      </div>

      {/* Submit Assignment Dialog */}
      <Dialog
        open={Boolean(submittingAssignment)}
        onClose={() => setSubmittingAssignment(null)}
        title={`Submit: ${submittingAssignment?.title ?? ''}`}
      >
        <div className="space-y-4">
          <FormField label="Solution Notes / GitHub / Summary" htmlFor="sa-txt" required>
            <Textarea
              id="sa-txt"
              rows={4}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Paste your repository URL or write your solution summary..."
            />
          </FormField>
          <FormField label="Attach Deliverable File (optional)" htmlFor="sa-file">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-emerald-800 p-4 text-xs font-bold cursor-pointer">
              <FileUp className="w-4 h-4" />
              <span>{uploading ? 'Uploading...' : fileName || 'Upload PDF / ZIP / TXT'}</span>
              <input id="sa-file" type="file" className="sr-only" onChange={handleUpload} />
            </label>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSubmittingAssignment(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={submitWork.isPending}
              disabled={contentText.trim().length < 3}
              onClick={() => submitWork.mutate()}
            >
              Submit Assignment
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
