import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Download,
  List,
  Megaphone,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AnnouncementDTO,
  ContactMessageDTO,
  ContactStatus,
  CounselingRequestDTO,
  CounselingStatus,
  CourseDTO,
  EnrollmentDTO,
  EnrollmentStatus,
  PaginatedResponse,
  PaymentStatus,
  UserDTO,
} from '@shared/types/domain';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { Tabs } from '../../components/ui/Tabs';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateShort } from '../../lib/format';
import { statusTone } from '../portal/statusTone';

export const AdminOperationsTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [subTab, setSubTab] = useState<'enrollments' | 'counseling' | 'messages' | 'announcements'>(
    'enrollments'
  );
  const [counselingView, setCounselingView] = useState<'list' | 'calendar'>('list');

  // Enrollments state
  const { data: enrollmentsData } = useQuery({
    queryKey: ['admin-enrollments'],
    queryFn: () => api.get<PaginatedResponse<EnrollmentDTO>>('/enrollments?limit=100'),
  });
  const { data: usersData } = useQuery({
    queryKey: ['admin-users-lookup'],
    queryFn: () => api.get<PaginatedResponse<UserDTO>>('/users?limit=100'),
  });
  const { data: coursesData } = useQuery({
    queryKey: ['admin-courses-lookup'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100&status=all'),
  });

  const [manualOpen, setManualOpen] = useState(false);
  const [mUserId, setMUserId] = useState('');
  const [mCourseId, setMCourseId] = useState('');

  const updateEnrollment = useMutation({
    mutationFn: (payload: {
      id: string;
      status?: EnrollmentStatus;
      paymentStatus?: PaymentStatus;
    }) => api.patch(`/enrollments/${payload.id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      showToast('Enrollment updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const manualEnroll = useMutation({
    mutationFn: () =>
      api.post('/enrollments', {
        userId: mUserId,
        courseId: mCourseId,
        status: 'approved',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setManualOpen(false);
      showToast('Student manually enrolled.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Counseling
  const { data: counselingData } = useQuery({
    queryKey: ['admin-counseling'],
    queryFn: () => api.get<PaginatedResponse<CounselingRequestDTO>>('/counseling?limit=100'),
    enabled: subTab === 'counseling',
  });

  const counselors = useMemo(
    () => (usersData?.data ?? []).filter((u) => u.role === 'teacher' || u.role === 'admin'),
    [usersData]
  );

  const [counselingEdit, setCounselingEdit] = useState<CounselingRequestDTO | null>(null);
  const [cCounselorId, setCCounselorId] = useState('');
  const [cStatus, setCStatus] = useState<CounselingStatus>('new');
  const [cNotes, setCNotes] = useState('');

  const updateCounseling = useMutation({
    mutationFn: () => {
      if (!counselingEdit) throw new Error('No request selected');
      return api.patch(`/counseling/${counselingEdit.id}`, {
        counselorId: cCounselorId || null,
        status: cStatus,
        notes: cNotes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-counseling'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setCounselingEdit(null);
      showToast('Counseling request updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const groupedBySlot = useMemo(() => {
    const map = new Map<string, CounselingRequestDTO[]>();
    for (const req of counselingData?.data ?? []) {
      const list = map.get(req.preferredSlot) ?? [];
      list.push(req);
      map.set(req.preferredSlot, list);
    }
    return Array.from(map.entries());
  }, [counselingData]);

  // Contact inbox
  const { data: contactData } = useQuery({
    queryKey: ['admin-contacts'],
    queryFn: () => api.get<PaginatedResponse<ContactMessageDTO>>('/contact?limit=100'),
    enabled: subTab === 'messages',
  });

  const [replyTarget, setReplyTarget] = useState<ContactMessageDTO | null>(null);
  const [replyNotes, setReplyNotes] = useState('');
  const [replyStatus, setReplyStatus] = useState<ContactStatus>('replied');

  const updateContact = useMutation({
    mutationFn: (payload: { id: string; status: ContactStatus; replyNotes?: string | null }) =>
      api.patch(`/contact/${payload.id}`, {
        status: payload.status,
        replyNotes: payload.replyNotes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setReplyTarget(null);
      showToast('Message updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Announcements
  const { data: announcementsData } = useQuery({
    queryKey: ['admin-announcements'],
    queryFn: () => api.get<{ data: AnnouncementDTO[] }>('/announcements'),
    enabled: subTab === 'announcements',
  });

  const [aTitle, setATitle] = useState('');
  const [aBody, setABody] = useState('');
  const [aTarget, setATarget] = useState<'all' | 'student' | 'teacher' | 'admin'>('all');
  const [aCourseId, setACourseId] = useState('');

  const createAnnouncement = useMutation({
    mutationFn: () =>
      api.post('/announcements', {
        title: aTitle,
        body: aBody,
        targetRole: aTarget,
        courseId: aCourseId || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
      setATitle('');
      setABody('');
      showToast('Announcement published.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteAnnouncement = useMutation({
    mutationFn: (id: string) => api.delete(`/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
      showToast('Announcement removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const enrollmentCols: ColumnDef<EnrollmentDTO>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (e) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{e.studentName}</p>
          <p className="text-xs text-slate-500 dark:text-emerald-200/70">{e.studentEmail}</p>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (e) => (
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-emerald-100">{e.courseTitle}</p>
          <p className="text-[11px] text-slate-500 dark:text-emerald-200/60">
            {e.batchName ?? 'General Cohort'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <Select
          value={e.status}
          aria-label={`Enrollment status for ${e.studentName}`}
          className="py-1.5 text-xs w-32"
          onChange={(ev) =>
            updateEnrollment.mutate({
              id: e.id,
              status: ev.target.value as EnrollmentStatus,
            })
          }
        >
          <option value="pending">pending</option>
          <option value="approved">approved</option>
          <option value="rejected">rejected</option>
          <option value="completed">completed</option>
        </Select>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (e) => (
        <Select
          value={e.paymentStatus}
          aria-label={`Payment status for ${e.studentName}`}
          className="py-1.5 text-xs w-28"
          onChange={(ev) =>
            updateEnrollment.mutate({
              id: e.id,
              paymentStatus: ev.target.value as PaymentStatus,
            })
          }
        >
          <option value="pending">pending</option>
          <option value="paid">paid</option>
          <option value="waived">waived</option>
          <option value="refunded">refunded</option>
        </Select>
      ),
    },
  ];

  const counselingCols: ColumnDef<CounselingRequestDTO>[] = [
    {
      key: 'lead',
      header: 'Applicant',
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{c.fullName}</p>
          <p className="text-xs text-slate-500 dark:text-emerald-200/70">
            {c.phone} {c.email ? `· ${c.email}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'track',
      header: 'Track & Slot',
      render: (c) => (
        <div>
          <p className="text-xs font-bold">{c.track}</p>
          <p className="text-[11px] text-slate-500 dark:text-emerald-200/70">{c.preferredSlot}</p>
        </div>
      ),
    },
    {
      key: 'counselor',
      header: 'Counselor',
      render: (c) => (
        <span className="text-xs font-semibold">{c.counselorName ?? 'Unassigned'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <Badge tone={statusTone(c.status)}>{c.status}</Badge>,
    },
    {
      key: 'action',
      header: 'Manage',
      render: (c) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setCounselingEdit(c);
            setCCounselorId(c.counselorId ?? '');
            setCStatus(c.status);
            setCNotes(c.notes ?? '');
          }}
        >
          Update
        </Button>
      ),
    },
  ];

  const contactCols: ColumnDef<ContactMessageDTO>[] = [
    {
      key: 'sender',
      header: 'Sender',
      render: (m) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white">{m.fullName}</p>
          <p className="text-xs text-slate-500 dark:text-emerald-200/70">
            {m.email} · {m.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Inquiry',
      render: (m) => (
        <div className="max-w-xs">
          <p className="text-xs font-bold">{m.subject}</p>
          <p className="text-xs text-slate-500 dark:text-emerald-200/75 truncate">{m.message}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => <Badge tone={statusTone(m.status)}>{m.status}</Badge>,
    },
    {
      key: 'action',
      header: 'Actions',
      render: (m) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setReplyTarget(m);
            setReplyNotes(m.replyNotes ?? '');
            setReplyStatus(m.status === 'unread' ? 'read' : m.status);
          }}
        >
          Review
        </Button>
      ),
    },
  ];

  const students = (usersData?.data ?? []).filter((u) => u.role === 'student');
  const courses = coursesData?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'enrollments', label: 'Enrollments', count: enrollmentsData?.meta.total },
            { id: 'counseling', label: 'Counseling', count: counselingData?.meta.total },
            { id: 'messages', label: 'Inbox', count: contactData?.meta.total },
            { id: 'announcements', label: 'Announcements' },
          ]}
          value={subTab}
          onChange={setSubTab}
        />

        {subTab === 'enrollments' && (
          <div className="flex items-center gap-2">
            <a
              href="/api/v1/enrollments/export"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-emerald-800 bg-white dark:bg-emerald-950/50 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-emerald-100"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </a>
            <Button
              size="sm"
              variant="accent"
              onClick={() => {
                setMUserId(students[0]?.id ?? '');
                setMCourseId(courses[0]?.id ?? '');
                setManualOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Manual Enroll</span>
            </Button>
          </div>
        )}

        {subTab === 'counseling' && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={counselingView === 'list' ? 'primary' : 'outline'}
              onClick={() => setCounselingView('list')}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </Button>
            <Button
              size="sm"
              variant={counselingView === 'calendar' ? 'primary' : 'outline'}
              onClick={() => setCounselingView('calendar')}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>By Slot</span>
            </Button>
            <a
              href="/api/v1/counseling/export"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-emerald-800 bg-white dark:bg-emerald-950/50 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-emerald-100"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </a>
          </div>
        )}
      </div>

      {subTab === 'enrollments' && (
        <Table
          data={enrollmentsData?.data ?? []}
          columns={enrollmentCols}
          rowKey={(e) => e.id}
          emptyState={<EmptyState title="No enrollments" description="Student enrollments will appear here." />}
        />
      )}

      {subTab === 'counseling' &&
        (counselingView === 'list' ? (
          <Table
            data={counselingData?.data ?? []}
            columns={counselingCols}
            rowKey={(c) => c.id}
            emptyState={<EmptyState title="No counseling requests" description="Booked calls will show up here." />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedBySlot.map(([slot, list]) => (
              <div
                key={slot}
                className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-emerald-900 pb-2">
                  <p className="text-xs font-extrabold text-emerald-900 dark:text-emerald-300">
                    {slot}
                  </p>
                  <Badge tone="emerald">{list.length}</Badge>
                </div>
                <div className="space-y-2">
                  {list.map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => {
                        setCounselingEdit(req);
                        setCCounselorId(req.counselorId ?? '');
                        setCStatus(req.status);
                        setCNotes(req.notes ?? '');
                      }}
                      className="w-full text-left rounded-xl p-2.5 bg-slate-50 dark:bg-emerald-950/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {req.fullName}
                        </span>
                        <Badge tone={statusTone(req.status)}>{req.status}</Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-emerald-200/70 mt-0.5">
                        {req.track} · {req.counselorName ?? 'Unassigned'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}

      {subTab === 'messages' && (
        <Table
          data={contactData?.data ?? []}
          columns={contactCols}
          rowKey={(m) => m.id}
          emptyState={<EmptyState title="Inbox empty" description="Contact inquiries will arrive here." />}
        />
      )}

      {subTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-orange-600" />
              <span>Publish Announcement</span>
            </h3>
            <FormField label="Headline" htmlFor="an-title" required>
              <Input
                id="an-title"
                value={aTitle}
                onChange={(e) => setATitle(e.target.value)}
                placeholder="e.g., Weekend Doubt Clearing Session"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Audience" htmlFor="an-role">
                <Select
                  id="an-role"
                  value={aTarget}
                  onChange={(e) =>
                    setATarget(e.target.value as 'all' | 'student' | 'teacher' | 'admin')
                  }
                >
                  <option value="all">Everyone</option>
                  <option value="student">Students</option>
                  <option value="teacher">Teachers</option>
                </Select>
              </FormField>
              <FormField label="Course Scope" htmlFor="an-course">
                <Select
                  id="an-course"
                  value={aCourseId}
                  onChange={(e) => setACourseId(e.target.value)}
                >
                  <option value="">Academy-Wide</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <FormField label="Message" htmlFor="an-body" required>
              <Textarea
                id="an-body"
                rows={4}
                value={aBody}
                onChange={(e) => setABody(e.target.value)}
              />
            </FormField>
            <Button
              variant="accent"
              loading={createAnnouncement.isPending}
              disabled={aTitle.trim().length < 3 || aBody.trim().length < 5}
              onClick={() => createAnnouncement.mutate()}
            >
              Publish Notice
            </Button>
          </div>

          <div className="lg:col-span-3 space-y-3">
            {(announcementsData?.data ?? []).map((ann) => (
              <div
                key={ann.id}
                className="rounded-2xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-slate-950 dark:text-white text-sm">
                      {ann.title}
                    </h4>
                    <Badge tone="emerald">{ann.targetRole}</Badge>
                    {ann.courseTitle && <Badge tone="teal">{ann.courseTitle}</Badge>}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-emerald-200/80">{ann.body}</p>
                  <p className="text-[11px] text-slate-400">
                    {formatDateShort(ann.createdAt)} · {ann.authorName ?? 'Staff'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteAnnouncement.mutate(ann.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Enroll Dialog */}
      <Dialog
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Manual Course Enrollment"
      >
        <div className="space-y-4">
          <FormField label="Student" htmlFor="me-user">
            <Select id="me-user" value={mUserId} onChange={(e) => setMUserId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.email})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Course" htmlFor="me-course">
            <Select
              id="me-course"
              value={mCourseId}
              onChange={(e) => setMCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setManualOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={manualEnroll.isPending}
              disabled={!mUserId || !mCourseId}
              onClick={() => manualEnroll.mutate()}
            >
              Approve & Enroll
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Counseling Update Dialog */}
      <Dialog
        open={Boolean(counselingEdit)}
        onClose={() => setCounselingEdit(null)}
        title={`Counseling: ${counselingEdit?.fullName ?? ''}`}
        subtitle={counselingEdit?.preferredSlot}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Assign Counselor" htmlFor="ce-counselor">
              <Select
                id="ce-counselor"
                value={cCounselorId}
                onChange={(e) => setCCounselorId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {counselors.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Status" htmlFor="ce-status">
              <Select
                id="ce-status"
                value={cStatus}
                onChange={(e) => setCStatus(e.target.value as CounselingStatus)}
              >
                <option value="new">new</option>
                <option value="scheduled">scheduled</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Counselor Notes" htmlFor="ce-notes">
            <Textarea
              id="ce-notes"
              rows={3}
              value={cNotes}
              onChange={(e) => setCNotes(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCounselingEdit(null)}>
              Cancel
            </Button>
            <Button loading={updateCounseling.isPending} onClick={() => updateCounseling.mutate()}>
              Save Assignment
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Contact Review Dialog */}
      <Dialog
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title={replyTarget?.subject ?? 'Message'}
        subtitle={`${replyTarget?.fullName ?? ''} · ${replyTarget?.email ?? ''}`}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-emerald-950/60 p-4 text-sm text-slate-700 dark:text-emerald-100">
            {replyTarget?.message}
          </div>
          <FormField label="Status" htmlFor="cr-status">
            <Select
              id="cr-status"
              value={replyStatus}
              onChange={(e) => setReplyStatus(e.target.value as ContactStatus)}
            >
              <option value="unread">unread</option>
              <option value="read">read</option>
              <option value="replied">replied</option>
              <option value="archived">archived</option>
            </Select>
          </FormField>
          <FormField label="Internal Reply / Follow-up Notes" htmlFor="cr-notes">
            <Textarea
              id="cr-notes"
              rows={3}
              value={replyNotes}
              onChange={(e) => setReplyNotes(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReplyTarget(null)}>
              Close
            </Button>
            <Button
              loading={updateContact.isPending}
              onClick={() => {
                if (!replyTarget) return;
                updateContact.mutate({
                  id: replyTarget.id,
                  status: replyStatus,
                  replyNotes: replyNotes || null,
                });
              }}
            >
              Update Message
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
