import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarClock,
  CalendarPlus,
  CheckSquare,
  ClipboardList,
  Eye,
  FileCheck,
  FolderOpen,
  Lock,
  Plus,
  Send,
  Trash2,
  Upload,
  UserCheck,
  Video,
} from 'lucide-react';
import type {
  AssignmentDTO,
  AttendanceDTO,
  AttendanceStatus,
  ClassTimingDTO,
  CounselingRequestDTO,
  CounselingStatus,
  CourseDTO,
  CourseRegistrationDTO,
  DocumentDTO,
  EnrollmentDTO,
  PaginatedResponse,
  SessionDTO,
  SubmissionDTO,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { SearchInput } from '../../components/ui/SearchInput';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { statusTone } from '../portal/statusTone';

/* 1. Course Registrations & Demo Bookings */
export const TeacherRegistrationsSection: React.FC<{
  initialTab?: 'registrations' | 'demos';
}> = ({ initialTab = 'registrations' }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const { data: regRes, isLoading: regLoading } = useQuery({
    queryKey: ['teacher', 'registrations', search],
    queryFn: () =>
      api.get<PaginatedResponse<CourseRegistrationDTO>>(
        `/registrations?limit=50${search ? `&search=${encodeURIComponent(search)}` : ''}`
      ),
    enabled: initialTab === 'registrations',
  });

  const { data: demoRes, isLoading: demoLoading } = useQuery({
    queryKey: ['teacher', 'demos'],
    queryFn: () => api.get<PaginatedResponse<CounselingRequestDTO>>('/counseling?limit=50'),
    enabled: initialTab === 'demos',
  });

  const updateDemo = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CounselingStatus }) =>
      api.patch(`/counseling/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'demos'] });
      showToast('Demo booking status updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  if (initialTab === 'demos') {
    const demos = demoRes?.data ?? [];
    const cols: ColumnDef<CounselingRequestDTO>[] = [
      {
        key: 'name',
        header: 'Lead / Student',
        render: (d) => (
          <div>
            <p className="font-bold text-[var(--text-primary)]">{d.fullName}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {d.email} · {d.phone}
            </p>
          </div>
        ),
      },
      {
        key: 'interest',
        header: 'Goal / Level',
        render: (d) => (
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {d.track || d.levelCode || 'General Inquiry'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] line-clamp-1">
              {d.topic || d.notes || 'Discovery call'}
            </p>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (d) => (
          <Select
            aria-label={`Status for ${d.fullName}`}
            value={d.status}
            onChange={(e) =>
              updateDemo.mutate({ id: d.id, status: e.target.value as CounselingStatus })
            }
          >
            <option value="new">New</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        ),
      },
    ];

    return (
      <Card className="p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Demo Bookings &amp; Discovery Calls
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Update demo status after completing trial evaluations with prospective learners.
          </p>
        </div>
        {demoLoading ? (
          <p className="text-sm text-[var(--text-muted)]">Loading demo bookings...</p>
        ) : (
          <Table
            columns={cols}
            data={demos}
            rowKey={(d) => d.id}
            emptyState={
              <EmptyState
                title="No demo bookings assigned"
                description="Trial requests and counseling leads will appear here."
                icon={<ClipboardList className="w-5 h-5" />}
              />
            }
          />
        )}
      </Card>
    );
  }

  const regs = regRes?.data ?? [];
  const regCols: ColumnDef<CourseRegistrationDTO>[] = [
    {
      key: 'student',
      header: 'Applicant',
      render: (r) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{r.studentName}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {r.email} · {r.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course / Level',
      render: (r) => (
        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {r.courseTitle ?? r.programLevel ?? 'Program'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {r.batchPreference || 'Flexible slot'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge
          tone={
            r.status === 'converted' || r.status === 'approved'
              ? 'green'
              : r.status === 'rejected'
                ? 'red'
                : 'amber'
          }
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'created',
      header: 'Submitted',
      render: (r) => (
        <span className="text-xs text-[var(--text-muted)]">
          {formatDateShort(r.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Course Registrations
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Incoming student registration queue for faculty review.
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search applicant..."
          className="sm:w-64"
        />
      </div>
      {regLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading registrations...</p>
      ) : (
        <Table
          columns={regCols}
          data={regs}
          rowKey={(r) => r.id}
          emptyState={
            <EmptyState
              title="No registrations yet"
              description="Student registration submissions will appear here."
              icon={<UserCheck className="w-5 h-5" />}
            />
          }
        />
      )}
    </Card>
  );
};

/* 2. Classes & Class Timings */
export const TeacherClassesSection: React.FC<{ onScheduleClass: () => void }> = ({
  onScheduleClass,
}) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: sessionsRes, isLoading } = useQuery({
    queryKey: ['teacher', 'sessions', 'all'],
    queryFn: () => api.get<PaginatedResponse<SessionDTO>>('/sessions?limit=50'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      showToast('Session removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const sessions = sessionsRes?.data ?? [];

  const cols: ColumnDef<SessionDTO>[] = [
    {
      key: 'title',
      header: 'Session',
      render: (s) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{s.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {s.courseTitle}
            {s.studentName ? ` · 1-on-1 (${s.studentName})` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (s) => (
        <span className="text-xs font-medium text-[var(--text-body)]">
          {formatDateTime(s.sessionDate)} ({s.durationMinutes}m)
        </span>
      ),
    },
    {
      key: 'link',
      header: 'Classroom',
      render: (s) =>
        s.meetingUrl ? (
          <a
            href={s.meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Join Room</span>
          </a>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">—</span>
        ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (s) => (
        <Button size="sm" variant="danger" onClick={() => deleteMutation.mutate(s.id)}>
          <Trash2 className="w-3.5 h-3.5" />
          <span>Remove</span>
        </Button>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Classes &amp; Live Sessions
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            All scheduled cohort classes and 1-on-1 live classrooms.
          </p>
        </div>
        <Button variant="primary" onClick={onScheduleClass}>
          <CalendarPlus className="w-4 h-4" />
          <span>Schedule New Class</span>
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading sessions...</p>
      ) : (
        <Table
          columns={cols}
          data={sessions}
          rowKey={(s) => s.id}
          emptyState={
            <EmptyState
              title="No classes scheduled"
              description="Schedule a class session to generate live classroom links for your students."
              icon={<Video className="w-5 h-5" />}
              action={
                <Button variant="navy" onClick={onScheduleClass}>
                  Schedule New Class
                </Button>
              }
            />
          }
        />
      )}
    </Card>
  );
};

export const TeacherTimingsSection: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [courseId, setCourseId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('Mon - Fri');
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('18:00');

  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'teacher-timings'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
  });

  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'timings'],
    queryFn: () => api.get<PaginatedResponse<ClassTimingDTO>>('/class-timings?limit=50'),
  });

  const courses = coursesRes?.data ?? [];

  const addMutation = useMutation({
    mutationFn: () => {
      const targetCourseId = courseId || courses[0]?.id;
      if (!targetCourseId) throw new Error('Select a course');
      return api.post('/class-timings', {
        courseId: targetCourseId,
        dayOfWeek,
        startTime,
        endTime,
        capacity: 25,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'timings'] });
      showToast('Class timing slot added.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/class-timings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'timings'] });
      showToast('Slot removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const timings = res?.data ?? [];

  return (
    <Card className="p-6 space-y-5">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Class Timings &amp; Weekly Slots
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Recurring schedule slots shown during student registration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)]">
        <Select
          aria-label="Course for timing"
          value={courseId || courses[0]?.id || ''}
          onChange={(e) => setCourseId(e.target.value)}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
        <Input
          value={dayOfWeek}
          onChange={(e) => setDayOfWeek(e.target.value)}
          placeholder="Days (e.g. Mon - Wed)"
        />
        <Input
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          placeholder="Start (17:00)"
        />
        <Input
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          placeholder="End (18:00)"
        />
        <Button
          variant="primary"
          loading={addMutation.isPending}
          disabled={!dayOfWeek.trim()}
          onClick={() => addMutation.mutate()}
        >
          <Plus className="w-4 h-4" />
          <span>Add Timing</span>
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading slots...</p>
      ) : timings.length === 0 ? (
        <EmptyState
          title="No timing slots configured"
          description="Add weekly schedule timings above."
          icon={<CalendarClock className="w-5 h-5" />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {timings.map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {t.courseTitle || 'Academy Program'}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.dayOfWeek}</p>
                <p className="text-xs font-semibold text-[var(--accent-primary)] mt-0.5">
                  {t.startTime} – {t.endTime}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Delete timing ${t.dayOfWeek}`}
                onClick={() => deleteMutation.mutate(t.id)}
                className="text-xs text-[var(--danger-text)] hover:underline p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* 3. Documents Hub */
export const TeacherDocumentsSection: React.FC<{
  onUploadDocument: () => void;
  onSendDocument: (doc: DocumentDTO) => void;
  onViewDocument: (doc: DocumentDTO) => void;
}> = ({ onUploadDocument, onSendDocument, onViewDocument }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const { data: docsRes, isLoading } = useQuery({
    queryKey: ['teacher', 'documents', search],
    queryFn: () =>
      api.get<PaginatedResponse<DocumentDTO>>(
        `/documents?limit=50${search ? `&search=${encodeURIComponent(search)}` : ''}`
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      showToast('Document deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const docs = docsRes?.data ?? [];

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Teaching Documents &amp; Notes Hub
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Upload PDF worksheets or study guides and send them for watermarked web-only
            viewing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter documents..."
            className="sm:w-56"
          />
          <Button variant="secondary" onClick={onUploadDocument}>
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading documents...</p>
      ) : docs.length === 0 ? (
        <EmptyState
          title="No teaching documents found"
          description="Upload worksheets, PDF notes, or reference handouts to distribute to students."
          icon={<FolderOpen className="w-6 h-6" />}
          action={
            <Button variant="secondary" onClick={onUploadDocument}>
              Upload First Document
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {doc.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-0.5">
                    {doc.description || doc.courseTitle || 'Academy learning resource'}
                  </p>
                </div>
                <Badge tone="green">{doc.docType}</Badge>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {doc.webViewOnly && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--surface-card)] text-[var(--accent-primary)] border border-[var(--border-default)] text-[11px] font-bold">
                    <Lock className="w-3 h-3" />
                    <span>Web View Only</span>
                  </span>
                )}
                <Badge tone="slate">{doc.visibility}</Badge>
                {typeof doc.recipientCount === 'number' && doc.recipientCount > 0 && (
                  <Badge tone="green">Sent to {doc.recipientCount}</Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onViewDocument(doc)}
                  className="px-3 py-1.5 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View in Web</span>
                </button>
                <Button size="sm" variant="primary" onClick={() => onSendDocument(doc)}>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteMutation.mutate(doc.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* 4. Attendance Marking */
export const TeacherAttendanceSection: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: sessionsRes } = useQuery({
    queryKey: ['teacher', 'sessions', 'attendance'],
    queryFn: () => api.get<PaginatedResponse<SessionDTO>>('/sessions?limit=50'),
  });

  const sessions = useMemo(() => sessionsRes?.data ?? [], [sessionsRes]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const activeSession =
    sessions.find((s) => s.id === selectedSessionId) ?? sessions[0] ?? null;

  const { data: rosterRes } = useQuery({
    queryKey: ['teacher', 'attendance-roster', activeSession?.courseId],
    queryFn: () =>
      api.get<PaginatedResponse<EnrollmentDTO>>(
        `/enrollments?courseId=${activeSession?.courseId ?? ''}&limit=100`
      ),
    enabled: Boolean(activeSession?.courseId),
  });

  const { data: existingRes } = useQuery({
    queryKey: ['teacher', 'attendance', activeSession?.id],
    queryFn: () =>
      api.get<{ data: AttendanceDTO[] }>(`/attendance/session/${activeSession?.id ?? ''}`),
    enabled: Boolean(activeSession?.id),
  });

  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});

  const roster = (rosterRes?.data ?? []).filter(
    (e) => e.status === 'approved' || e.status === 'completed'
  );
  const existingMap = new Map((existingRes?.data ?? []).map((a) => [a.studentId, a.status]));

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!activeSession) throw new Error('Select a session first');
      return api.post('/attendance/mark', {
        sessionId: activeSession.id,
        records: roster.map((r) => ({
          studentId: r.userId,
          status: draft[r.userId] ?? existingMap.get(r.userId) ?? 'present',
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
      queryClient.invalidateQueries({ queryKey: ['parent'] });
      showToast('Attendance records saved.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Session Attendance
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Mark student attendance for any live class session.
          </p>
        </div>
        {sessions.length > 0 && (
          <Select
            aria-label="Choose session"
            value={activeSession?.id ?? ''}
            onChange={(e) => {
              setSelectedSessionId(e.target.value);
              setDraft({});
            }}
            className="sm:w-80"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({formatDateShort(s.sessionDate)})
              </option>
            ))}
          </Select>
        )}
      </div>

      {!activeSession ? (
        <EmptyState
          title="No sessions available"
          description="Schedule a session first to record attendance."
          icon={<CheckSquare className="w-5 h-5" />}
        />
      ) : roster.length === 0 ? (
        <EmptyState
          title="No enrolled learners in this course"
          description="Approved course enrollments appear here for attendance marking."
          icon={<CheckSquare className="w-5 h-5" />}
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {roster.map((student) => {
              const current =
                draft[student.userId] ?? existingMap.get(student.userId) ?? 'present';
              return (
                <div
                  key={student.id}
                  className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {student.studentName}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{student.studentEmail}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['present', 'late', 'absent', 'excused'] as AttendanceStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, [student.userId]: st }))
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-colors ${
                            current === st
                              ? st === 'absent'
                                ? 'bg-[var(--danger-solid)] text-white'
                                : 'bg-[var(--accent-primary)] text-white'
                              : 'bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--surface-tint-hover)]'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end">
            <Button
              variant="navy"
              loading={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Save Attendance</span>
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

/* 5. Assignments & Grading */
export const TeacherAssignmentsSection: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'teacher-assign'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
  });
  const { data: assignmentsRes } = useQuery({
    queryKey: ['teacher-assignments'],
    queryFn: () => api.get<PaginatedResponse<AssignmentDTO>>('/assignments?limit=50'),
  });
  const { data: submissionsRes } = useQuery({
    queryKey: ['teacher-submissions'],
    queryFn: () => api.get<PaginatedResponse<SubmissionDTO>>('/submissions?limit=50'),
  });

  const courses = coursesRes?.data ?? [];
  const assignments = assignmentsRes?.data ?? [];
  const submissions = submissionsRes?.data ?? [];

  const [createOpen, setCreateOpen] = useState(false);
  const [aCourseId, setACourseId] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aDesc, setADesc] = useState('');
  const [aDue, setADue] = useState('2026-06-30');
  const [aMax, setAMax] = useState('100');

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/assignments', {
        courseId: aCourseId || courses[0]?.id,
        title: aTitle,
        description: aDesc,
        dueDate: aDue,
        maxPoints: Number(aMax) || 100,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-assignments'] });
      setCreateOpen(false);
      setATitle('');
      setADesc('');
      showToast('Homework / assignment published.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const [gradingSub, setGradingSub] = useState<SubmissionDTO | null>(null);
  const [score, setScore] = useState('90');
  const [feedback, setFeedback] = useState('');

  const gradeMutation = useMutation({
    mutationFn: () => {
      if (!gradingSub) throw new Error('No submission selected');
      return api.patch(`/submissions/${gradingSub.id}/grade`, {
        score: Number(score),
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-submissions'] });
      setGradingSub(null);
      showToast('Submission graded.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const subCols: ColumnDef<SubmissionDTO>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (s) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{s.studentName}</p>
          <p className="text-xs text-[var(--text-muted)]">{s.assignmentTitle}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <Badge tone={statusTone(s.status)}>{s.status}</Badge>,
    },
    {
      key: 'score',
      header: 'Score',
      render: (s) => (
        <span className="font-bold text-xs">
          {s.score !== null ? `${s.score}` : 'Pending'}
        </span>
      ),
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (s) => (
        <Button
          size="sm"
          variant="amber"
          onClick={() => {
            setGradingSub(s);
            setScore(String(s.score ?? 90));
            setFeedback(s.feedback ?? '');
          }}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>{s.status === 'graded' ? 'Edit Grade' : 'Grade'}</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Homework &amp; Practice Tasks
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Create module practice tasks and review student work.
            </p>
          </div>
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>New Assignment</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">{a.title}</p>
                <Badge tone="amber">{a.maxPoints} pts</Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)] line-clamp-2">{a.description}</p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {a.courseTitle} · Due {formatDateShort(a.dueDate)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          Student Submissions
        </h3>
        <Table
          columns={subCols}
          data={submissions}
          rowKey={(s) => s.id}
          emptyState={
            <EmptyState
              title="No submissions yet"
              description="Student assignment submissions appear here for grading."
              icon={<FileCheck className="w-5 h-5" />}
            />
          }
        />
      </Card>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Publish Homework / Assignment"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              Publish
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Course" htmlFor="ta-course">
            <Select
              id="ta-course"
              value={aCourseId || courses[0]?.id || ''}
              onChange={(e) => setACourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Assignment Title" htmlFor="ta-title" required>
            <Input id="ta-title" value={aTitle} onChange={(e) => setATitle(e.target.value)} />
          </FormField>
          <FormField label="Instructions" htmlFor="ta-desc" required>
            <Textarea
              id="ta-desc"
              rows={3}
              value={aDesc}
              onChange={(e) => setADesc(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Due Date" htmlFor="ta-due">
              <Input
                id="ta-due"
                type="date"
                value={aDue}
                onChange={(e) => setADue(e.target.value)}
              />
            </FormField>
            <FormField label="Max Points" htmlFor="ta-max">
              <Input
                id="ta-max"
                type="number"
                value={aMax}
                onChange={(e) => setAMax(e.target.value)}
              />
            </FormField>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(gradingSub)}
        onClose={() => setGradingSub(null)}
        title="Grade Student Submission"
        subtitle={
          gradingSub ? `${gradingSub.studentName} — ${gradingSub.assignmentTitle}` : ''
        }
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setGradingSub(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={gradeMutation.isPending}
              onClick={() => gradeMutation.mutate()}
            >
              Save Grade
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Score" htmlFor="grade-score">
            <Input
              id="grade-score"
              type="number"
              value={score}
              onChange={(e) => setScore(e.target.value)}
            />
          </FormField>
          <FormField label="Faculty Feedback" htmlFor="grade-fb">
            <Textarea
              id="grade-fb"
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </FormField>
        </div>
      </Dialog>
    </div>
  );
};
