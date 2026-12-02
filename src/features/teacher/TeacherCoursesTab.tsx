import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, CheckSquare, Megaphone, Upload, Users } from 'lucide-react';
import type {
  AttendanceDTO,
  AttendanceStatus,
  BatchDTO,
  CourseDTO,
  EnrollmentDTO,
  PaginatedResponse,
  ResourceFormat,
  SessionDTO,
} from '@shared/types/domain';
import { useAuth } from '../../app/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { statusTone } from '../portal/statusTone';
import { uploadPortalFile } from '../portal/uploadHelper';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const TeacherCoursesTab: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: coursesData } = useQuery({
    queryKey: ['teacher-courses', user?.id],
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>(
        user?.role === 'admin'
          ? '/courses?limit=100&status=all'
          : `/courses?limit=100&status=all&instructorId=${user?.id ?? ''}`
      ),
    enabled: Boolean(user),
  });

  const courses = useMemo(() => coursesData?.data ?? [], [coursesData]);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  useEffect(() => {
    if (!selectedCourseId && courses[0]) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0] ?? null;

  const { data: batchesData } = useQuery({
    queryKey: ['teacher-batches', activeCourse?.id],
    queryFn: () =>
      api.get<PaginatedResponse<BatchDTO>>(
        `/batches?courseId=${activeCourse?.id ?? ''}&limit=50`
      ),
    enabled: Boolean(activeCourse),
  });

  const { data: rosterData } = useQuery({
    queryKey: ['teacher-roster', activeCourse?.id],
    queryFn: () =>
      api.get<PaginatedResponse<EnrollmentDTO>>(
        `/enrollments?courseId=${activeCourse?.id ?? ''}&limit=100`
      ),
    enabled: Boolean(activeCourse),
  });

  const { data: sessionsData } = useQuery({
    queryKey: ['teacher-sessions', activeCourse?.id],
    queryFn: () =>
      api.get<PaginatedResponse<SessionDTO>>(
        `/sessions?courseId=${activeCourse?.id ?? ''}&limit=50`
      ),
    enabled: Boolean(activeCourse),
  });

  const batches = batchesData?.data ?? [];
  const roster = (rosterData?.data ?? []).filter(
    (e) => e.status === 'approved' || e.status === 'completed'
  );
  const sessions = sessionsData?.data ?? [];

  // Schedule session dialog
  const [sessionOpen, setSessionOpen] = useState(false);
  const [sBatchId, setSBatchId] = useState('');
  const [sTitle, setSTitle] = useState('');
  const [sDate, setSDate] = useState('');
  const [sMeetingUrl, setSMeetingUrl] = useState('');

  const createSession = useMutation({
    mutationFn: () => {
      if (!activeCourse) throw new Error('No course selected');
      return api.post('/sessions', {
        courseId: activeCourse.id,
        batchId: sBatchId || batches[0]?.id,
        title: sTitle,
        sessionDate: sDate,
        durationMinutes: 90,
        meetingUrl: sMeetingUrl || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-stats'] });
      setSessionOpen(false);
      setSTitle('');
      showToast('Live session scheduled.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Attendance drawer/dialog for a session
  const [attendanceSession, setAttendanceSession] = useState<SessionDTO | null>(null);
  const { data: existingAttendance } = useQuery({
    queryKey: ['session-attendance', attendanceSession?.id],
    queryFn: () =>
      api.get<{ data: AttendanceDTO[] }>(`/attendance/session/${attendanceSession?.id ?? ''}`),
    enabled: Boolean(attendanceSession),
  });

  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    if (!attendanceSession) return;
    const next: Record<string, AttendanceStatus> = {};
    for (const student of roster) {
      const existing = existingAttendance?.data.find((a) => a.studentId === student.userId);
      next[student.userId] = existing?.status ?? 'present';
    }
    setAttendanceMap(next);
  }, [attendanceSession, existingAttendance, roster]);

  const saveAttendance = useMutation({
    mutationFn: () => {
      if (!attendanceSession) throw new Error('No session selected');
      return api.post('/attendance/mark', {
        sessionId: attendanceSession.id,
        records: roster.map((r) => ({
          studentId: r.userId,
          status: attendanceMap[r.userId] ?? 'present',
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session-attendance'] });
      setAttendanceSession(null);
      showToast('Attendance saved.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Upload material modal
  const [matOpen, setMatOpen] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mSummary, setMSummary] = useState('');
  const [mFormat, setMFormat] = useState<ResourceFormat>('PDF Guide');
  const [mFileId, setMFileId] = useState<string | null>(null);
  const [mFileName, setMFileName] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleMaterialUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeCourse) return;
    setUploading(true);
    try {
      const uploaded = await uploadPortalFile(file, {
        visibility: 'enrolled',
        courseId: activeCourse.id,
      });
      setMFileId(uploaded.id);
      setMFileName(uploaded.originalName);
      showToast(`Uploaded ${uploaded.originalName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const publishMaterial = useMutation({
    mutationFn: () => {
      if (!activeCourse) throw new Error('No course selected');
      return api.post('/resources', {
        title: mTitle,
        slug: `${slugify(mTitle)}-${Date.now().toString(36)}`,
        summary: mSummary,
        domain: activeCourse.category,
        category: 'Study Notes',
        format: mFormat,
        formatLabel: mFormat,
        visibility: 'enrolled',
        courseId: activeCourse.id,
        fileId: mFileId,
        previewSections: [{ heading: 'Lecture Notes', content: mSummary }],
        accentColor: 'emerald',
      });
    },
    onSuccess: () => {
      setMatOpen(false);
      setMTitle('');
      setMSummary('');
      setMFileId(null);
      setMFileName('');
      showToast('Course material uploaded.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Announcement dialog
  const [annOpen, setAnnOpen] = useState(false);
  const [aTitle, setATitle] = useState('');
  const [aBody, setABody] = useState('');

  const postAnnouncement = useMutation({
    mutationFn: () => {
      if (!activeCourse) throw new Error('No course selected');
      return api.post('/announcements', {
        title: aTitle,
        body: aBody,
        targetRole: 'student',
        courseId: activeCourse.id,
      });
    },
    onSuccess: () => {
      setAnnOpen(false);
      setATitle('');
      setABody('');
      showToast('Course announcement posted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const rosterCols: ColumnDef<EnrollmentDTO>[] = useMemo(
    () => [
      {
        key: 'student',
        header: 'Learner',
        render: (r) => (
          <div>
            <p className="font-bold text-slate-900 dark:text-white">{r.studentName}</p>
            <p className="text-xs text-slate-500 dark:text-emerald-200/70">{r.studentEmail}</p>
          </div>
        ),
      },
      {
        key: 'batch',
        header: 'Batch',
        render: (r) => <span className="text-xs">{r.batchName ?? 'General Cohort'}</span>,
      },
      {
        key: 'progress',
        header: 'Progress',
        render: (r) => <Badge tone="emerald">{r.progressPercent}%</Badge>,
      },
    ],
    []
  );

  if (courses.length === 0) {
    return (
      <EmptyState
        title="No courses assigned yet"
        description="Ask an academy administrator to assign you as the instructor for a course or batch."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <label
            htmlFor="tc-course-select"
            className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300"
          >
            Active Course
          </label>
          <Select
            id="tc-course-select"
            value={activeCourse?.id ?? ''}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-72"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={batches.length === 0}
            onClick={() => {
              setSBatchId(batches[0]?.id ?? '');
              setSessionOpen(true);
            }}
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Schedule Session</span>
          </Button>
          <Button size="sm" variant="outline" onClick={() => setMatOpen(true)}>
            <Upload className="w-4 h-4" />
            <span>Upload Material</span>
          </Button>
          <Button size="sm" variant="accent" onClick={() => setAnnOpen(true)}>
            <Megaphone className="w-4 h-4" />
            <span>Announce</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Roster */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-emerald-300 flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>Enrolled Roster ({roster.length})</span>
          </h3>
          <Table
            data={roster}
            columns={rosterCols}
            rowKey={(r) => r.id}
            emptyState={
              <EmptyState
                title="No approved learners yet"
                description="Approved students will appear here."
              />
            }
          />
        </div>

        {/* Sessions + Attendance */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 dark:text-emerald-300 flex items-center gap-2">
            <CheckSquare className="w-4 h-4" />
            <span>Sessions & Attendance ({sessions.length})</span>
          </h3>
          {sessions.length === 0 ? (
            <EmptyState
              title="No sessions scheduled"
              description={
                batches.length === 0
                  ? 'Ask an admin to create a batch before scheduling sessions.'
                  : 'Use Schedule Session above to plan your next class.'
              }
            />
          ) : (
            <div className="space-y-3">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-950 dark:text-white">
                      {s.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                      {formatDateTime(s.sessionDate)} · {s.durationMinutes} min
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={roster.length === 0}
                    onClick={() => setAttendanceSession(s)}
                  >
                    Mark Attendance
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Session Dialog */}
      <Dialog
        open={sessionOpen}
        onClose={() => setSessionOpen(false)}
        title="Schedule Live Session"
        subtitle={activeCourse?.title}
      >
        <div className="space-y-4">
          <FormField label="Batch" htmlFor="ss-batch">
            <Select
              id="ss-batch"
              value={sBatchId}
              onChange={(e) => setSBatchId(e.target.value)}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Session Title" htmlFor="ss-title" required>
            <Input
              id="ss-title"
              value={sTitle}
              onChange={(e) => setSTitle(e.target.value)}
              placeholder="e.g., Week 4: REST API Architecture"
            />
          </FormField>
          <FormField label="Date & Time" htmlFor="ss-date" required>
            <Input
              id="ss-date"
              type="datetime-local"
              value={sDate}
              onChange={(e) => setSDate(e.target.value)}
            />
          </FormField>
          <FormField label="Meeting Link (optional)" htmlFor="ss-url">
            <Input
              id="ss-url"
              value={sMeetingUrl}
              onChange={(e) => setSMeetingUrl(e.target.value)}
              placeholder="https://meet.example.com/cohort"
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSessionOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={createSession.isPending}
              disabled={sTitle.trim().length < 2 || !sDate}
              onClick={() => createSession.mutate()}
            >
              Schedule
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Mark Attendance Dialog */}
      <Dialog
        open={Boolean(attendanceSession)}
        onClose={() => setAttendanceSession(null)}
        title={`Attendance: ${attendanceSession?.title ?? ''}`}
        subtitle={`${roster.length} enrolled learners`}
      >
        <div className="space-y-4">
          <div className="divide-y divide-slate-100 dark:divide-emerald-900">
            {roster.map((student) => {
              const status = attendanceMap[student.userId] ?? 'present';
              return (
                <div
                  key={student.userId}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {student.studentName}
                    </p>
                    <p className="text-xs text-slate-500">{student.studentEmail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(status)}>{status}</Badge>
                    <Select
                      value={status}
                      aria-label={`Attendance for ${student.studentName}`}
                      className="w-32 py-1.5 text-xs"
                      onChange={(e) =>
                        setAttendanceMap((prev) => ({
                          ...prev,
                          [student.userId]: e.target.value as AttendanceStatus,
                        }))
                      }
                    >
                      <option value="present">present</option>
                      <option value="late">late</option>
                      <option value="excused">excused</option>
                      <option value="absent">absent</option>
                    </Select>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAttendanceSession(null)}>
              Cancel
            </Button>
            <Button loading={saveAttendance.isPending} onClick={() => saveAttendance.mutate()}>
              Save Attendance
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Upload Material Dialog */}
      <Dialog
        open={matOpen}
        onClose={() => setMatOpen(false)}
        title="Upload Course Material"
        subtitle={`Visible to enrolled learners in ${activeCourse?.title ?? ''}`}
      >
        <div className="space-y-4">
          <FormField label="Material Title" htmlFor="tm-title" required>
            <Input id="tm-title" value={mTitle} onChange={(e) => setMTitle(e.target.value)} />
          </FormField>
          <FormField label="Format" htmlFor="tm-fmt">
            <Select
              id="tm-fmt"
              value={mFormat}
              onChange={(e) => setMFormat(e.target.value as ResourceFormat)}
            >
              <option value="PDF Guide">PDF Guide</option>
              <option value="Code Repo">Code Repo</option>
              <option value="Interactive Notebook">Interactive Notebook</option>
            </Select>
          </FormField>
          <FormField label="Summary / Notes" htmlFor="tm-sum" required>
            <Textarea
              id="tm-sum"
              rows={3}
              value={mSummary}
              onChange={(e) => setMSummary(e.target.value)}
            />
          </FormField>
          <FormField label="Attach File (optional)" htmlFor="tm-file">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-emerald-800 p-4 text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {uploading ? 'Uploading...' : mFileName || 'Choose file (PDF, ZIP, TXT)'}
              </span>
              <input
                id="tm-file"
                type="file"
                className="sr-only"
                onChange={handleMaterialUpload}
              />
            </label>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMatOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={publishMaterial.isPending}
              disabled={mTitle.trim().length < 3 || mSummary.trim().length < 10}
              onClick={() => publishMaterial.mutate()}
            >
              Publish Material
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Course Announcement Dialog */}
      <Dialog
        open={annOpen}
        onClose={() => setAnnOpen(false)}
        title="Post Course Announcement"
        subtitle={activeCourse?.title}
      >
        <div className="space-y-4">
          <FormField label="Headline" htmlFor="ta-title" required>
            <Input id="ta-title" value={aTitle} onChange={(e) => setATitle(e.target.value)} />
          </FormField>
          <FormField label="Message" htmlFor="ta-body" required>
            <Textarea
              id="ta-body"
              rows={4}
              value={aBody}
              onChange={(e) => setABody(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAnnOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={postAnnouncement.isPending}
              disabled={aTitle.trim().length < 3 || aBody.trim().length < 5}
              onClick={() => postAnnouncement.mutate()}
            >
              Post Notice
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
