import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  FileUp,
  Lock,
  Megaphone,
  Send,
  Video,
} from 'lucide-react';
import type {
  AnnouncementDTO,
  AssignmentDTO,
  AttendanceDTO,
  DocumentDTO,
  PaginatedResponse,
  SessionDTO,
  SubmissionDTO,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { getViewerTimezone } from '../../config/content';
import { formatDateShort, formatDateTime } from '../../lib/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Textarea } from '../../components/ui/FormControls';
import { SearchInput } from '../../components/ui/SearchInput';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { statusTone } from '../portal/statusTone';
import { uploadPortalFile } from '../portal/uploadHelper';
import { isSessionJoinable } from './StudentOverviewSection';

/* 1. Documents Sent by Teacher */
export const StudentDocumentsSection: React.FC<{
  onViewDocument: (doc: DocumentDTO) => void;
}> = ({ onViewDocument }) => {
  const [search, setSearch] = useState('');

  const { data: res, isLoading } = useQuery({
    queryKey: ['student', 'documents', search],
    queryFn: () =>
      api.get<PaginatedResponse<DocumentDTO>>(
        `/documents?limit=50${search ? `&q=${encodeURIComponent(search)}` : ''}`
      ),
  });

  const docs = res?.data ?? [];

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Study Worksheets &amp; Documents
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--surface-tint)] text-[var(--accent-primary)] border border-[var(--border-default)] text-[11px] font-bold">
              <Lock className="w-3 h-3" />
              <span>Web View Only · Downloads Disabled</span>
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Open assigned handouts directly inside the watermarked academy web viewer.
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search documents..."
          className="sm:w-60"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading documents...</p>
      ) : docs.length === 0 ? (
        <EmptyState
          title="No documents assigned yet"
          description="Documents shared by your mentor will appear here."
          icon={<FileText className="w-6 h-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="green">{doc.docType}</Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {formatDateShort(doc.createdAt)}
                  </span>
                </div>
                <p className="text-sm font-bold text-[var(--text-primary)]">{doc.title}</p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {doc.description || doc.courseTitle || 'Protected course material'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onViewDocument(doc)}
                className="w-full py-2.5 rounded-xl border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View in Web</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* 2. Schedule & Live Meetings */
export const StudentScheduleSection: React.FC<{ title?: string }> = ({
  title = 'My Classes & Schedule',
}) => {
  const tz = getViewerTimezone();
  const { data: res, isLoading } = useQuery({
    queryKey: ['student', 'sessions'],
    queryFn: () => api.get<PaginatedResponse<SessionDTO>>('/sessions?limit=50'),
  });

  const sessions = res?.data ?? [];

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {title}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Join links activate automatically 30 minutes before your live classroom starts.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]">
          <Clock className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
          <span>{tz}</span>
        </span>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading schedule...</p>
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No classes scheduled"
          description="Upcoming live classrooms and 1-on-1 sessions will appear here."
          icon={<CalendarClock className="w-6 h-6" />}
        />
      ) : (
        <div className="space-y-3">
          {sessions.map((cls) => {
            const joinable = isSessionJoinable(cls);
            return (
              <div
                key={cls.id}
                className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{cls.title}</p>
                    <Badge tone="teal">{cls.courseTitle}</Badge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatDateTime(cls.sessionDate)} · {cls.durationMinutes} minutes
                  </p>
                  {cls.notes && <p className="text-xs text-[var(--text-body)]">{cls.notes}</p>}
                </div>
                <div className="shrink-0">
                  {cls.meetingUrl ? (
                    joinable ? (
                      <a
                        href={cls.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-10 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Live Classroom</span>
                      </a>
                    ) : (
                      <span className="inline-block px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)] text-xs font-bold">
                        Opens 30m prior
                      </span>
                    )
                  ) : (
                    <Badge tone="slate">Scheduled</Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

/* 3. Homework & Assignments */
export const StudentAssignmentsSection: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: assignRes, isLoading } = useQuery({
    queryKey: ['student', 'assignments'],
    queryFn: () => api.get<PaginatedResponse<AssignmentDTO>>('/assignments?limit=50'),
  });
  const { data: subRes } = useQuery({
    queryKey: ['student', 'submissions'],
    queryFn: () => api.get<PaginatedResponse<SubmissionDTO>>('/submissions?limit=100'),
  });

  const [submitting, setSubmitting] = useState<AssignmentDTO | null>(null);
  const [contentText, setContentText] = useState('');
  const [fileId, setFileId] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !submitting) return;
    setUploading(true);
    try {
      const uploaded = await uploadPortalFile(file, {
        visibility: 'enrolled',
        courseId: submitting.courseId,
      });
      setFileId(uploaded.id);
      setFileName(uploaded.originalName);
      showToast(`Attached ${uploaded.originalName}`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!submitting) throw new Error('No assignment selected');
      return api.post(`/assignments/${submitting.id}/submissions`, {
        contentText,
        fileId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student'] });
      setSubmitting(null);
      setContentText('');
      setFileId(null);
      setFileName('');
      showToast('Homework submitted!');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const assignments = assignRes?.data ?? [];
  const subByAssignment = new Map((subRes?.data ?? []).map((s) => [s.assignmentId, s]));

  return (
    <Card className="p-6 space-y-5">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Assignments &amp; Practice Tasks
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Submit module exercises and check mentor feedback.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading homework...</p>
      ) : assignments.length === 0 ? (
        <EmptyState
          title="No homework assigned yet"
          description="Module exercises and practice labs will appear here."
          icon={<ClipboardCheck className="w-6 h-6" />}
        />
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const sub = subByAssignment.get(a.id);
            return (
              <div
                key={a.id}
                className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{a.title}</p>
                    <Badge tone="amber">Due {formatDateShort(a.dueDate)}</Badge>
                    {sub && <Badge tone={statusTone(sub.status)}>{sub.status}</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-body)]">{a.description}</p>
                  {sub?.status === 'graded' && (
                    <p className="text-xs font-bold text-[var(--accent-primary)]">
                      Score: {sub.score}/{a.maxPoints}
                      {sub.feedback ? ` · "${sub.feedback}"` : ''}
                    </p>
                  )}
                </div>
                {!sub && (
                  <Button
                    size="sm"
                    variant="navy"
                    onClick={() => {
                      setSubmitting(a);
                      setContentText('');
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Work</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(submitting)}
        onClose={() => setSubmitting(null)}
        title="Submit Practice Work"
        subtitle={submitting?.title}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSubmitting(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={submitMutation.isPending}
              disabled={!contentText.trim() && !fileId}
              onClick={() => submitMutation.mutate()}
            >
              Submit Assignment
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Your Solution Notes / Summary" htmlFor="stu-sub-txt" required>
            <Textarea
              id="stu-sub-txt"
              rows={4}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Write your notes or paste solution details..."
            />
          </FormField>
          <div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--surface-tint)] text-xs font-bold text-[var(--text-primary)] cursor-pointer hover:bg-[var(--surface-tint-hover)]">
              <FileUp className="w-4 h-4 text-[var(--accent-secondary)]" />
              <span>{uploading ? 'Uploading...' : fileName || 'Attach File (Optional)'}</span>
              <input type="file" className="sr-only" onChange={handleUpload} />
            </label>
          </div>
        </div>
      </Dialog>
    </Card>
  );
};

/* 4. Attendance */
export const StudentAttendanceSection: React.FC = () => {
  const { data: res, isLoading } = useQuery({
    queryKey: ['student', 'attendance'],
    queryFn: () => api.get<{ data: AttendanceDTO[] }>('/attendance/me'),
  });

  const rows = res?.data ?? [];

  const cols: ColumnDef<AttendanceDTO>[] = [
    {
      key: 'markedAt',
      header: 'Date Logged',
      render: (a) => (
        <span className="text-xs font-medium">{formatDateShort(a.markedAt)}</span>
      ),
    },
    {
      key: 'session',
      header: 'Session ID',
      render: (a) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {a.sessionId.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => (
        <Badge tone={a.status === 'present' ? 'green' : a.status === 'late' ? 'amber' : 'red'}>
          {a.status}
        </Badge>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          My Attendance Log
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Attendance marked by your faculty for each class session.
        </p>
      </div>
      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading attendance...</p>
      ) : (
        <Table
          columns={cols}
          data={rows}
          rowKey={(a) => a.id}
          emptyState={
            <EmptyState
              title="No attendance records yet"
              description="Session attendance marks appear here once classes are logged."
              icon={<CheckCircle2 className="w-6 h-6" />}
            />
          }
        />
      )}
    </Card>
  );
};

/* 5. Notices */
export const StudentNoticesSection: React.FC = () => {
  const { data: res, isLoading } = useQuery({
    queryKey: ['student', 'notices'],
    queryFn: () => api.get<{ data: AnnouncementDTO[] }>('/announcements'),
  });

  const notices = res?.data ?? [];

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Megaphone className="w-5 h-5 text-[var(--accent-secondary)]" />
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Notice Board
        </h3>
      </div>
      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading notices...</p>
      ) : notices.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Updates from faculty and administrators appear here."
          icon={<Megaphone className="w-5 h-5" />}
        />
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">{n.title}</p>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {formatDateShort(n.createdAt)}
                </span>
              </div>
              <p className="text-xs text-[var(--text-body)]">{n.body}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
