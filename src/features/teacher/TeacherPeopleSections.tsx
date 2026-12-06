import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Edit3,
  GraduationCap,
  IndianRupee,
  Megaphone,
  Plus,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import type {
  AnnouncementDTO,
  CourseDTO,
  InvoiceDTO,
  PaginatedResponse,
  StudentProfileDTO,
} from '@shared/types/domain';
import { useAuth } from '../../app/AuthContext';
import { api, getErrorMessage } from '../../lib/api';
import { CONTENT_CONFIG, formatCurrencyInr } from '../../config/content';
import { formatDateShort } from '../../lib/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { ProgressBadge } from '../../components/ui/ProgressBadge';
import { SearchInput } from '../../components/ui/SearchInput';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { OfficialReceiptModal } from '../portal/OfficialReceiptModal';

/* Students Roster with Weekly Milestone Editor */
export const TeacherStudentsSection: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<StudentProfileDTO | null>(null);

  const [currentModule, setCurrentModule] = useState('');
  const [completedModules, setCompletedModules] = useState('0');
  const [totalModules, setTotalModules] = useState('42');
  const [levelLabel, setLevelLabel] = useState('');
  const [focusTopics, setFocusTopics] = useState('');
  const [practiceTasks, setPracticeTasks] = useState('');
  const [homeSupportTip, setHomeSupportTip] = useState('');

  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'student-profiles', search],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>(
        `/student-profiles?limit=100${search ? `&search=${encodeURIComponent(search)}` : ''}`
      ),
  });

  const openEditor = (s: StudentProfileDTO) => {
    setEditing(s);
    setCurrentModule(s.currentModule);
    setCompletedModules(String(s.completedModules));
    setTotalModules(String(s.totalModules));
    setLevelLabel(s.levelLabel);
    setFocusTopics(s.focusTopics);
    setPracticeTasks(s.practiceTasks);
    setHomeSupportTip(s.homeSupportTip);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!editing) throw new Error('No student selected');
      return api.patch(`/student-profiles/${editing.userId}`, {
        currentModule,
        completedModules: Number(completedModules) || 0,
        totalModules: Number(totalModules) || 42,
        levelLabel,
        focusTopics,
        practiceTasks,
        homeSupportTip,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
      queryClient.invalidateQueries({ queryKey: ['parent'] });
      setEditing(null);
      showToast('Student curriculum milestone updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const students = res?.data ?? [];

  const cols: ColumnDef<StudentProfileDTO>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (s) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{s.studentName}</p>
          <p className="text-xs font-mono text-[var(--text-muted)]">{s.rollNo}</p>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Track / Level',
      render: (s) => (
        <div>
          <Badge tone="teal">{s.levelLabel}</Badge>
          <p className="text-xs text-[var(--text-muted)] mt-1">{s.currentModule}</p>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Progress',
      render: (s) => (
        <ProgressBadge completed={s.completedModules} total={s.totalModules} size={48} />
      ),
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (s) => (
        <Button size="sm" variant="secondary" onClick={() => openEditor(s)}>
          <Edit3 className="w-3.5 h-3.5" />
          <span>Update Milestone</span>
        </Button>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Assigned Students
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Update weekly curriculum milestones,{' '}
            {CONTENT_CONFIG.focusTopicsLabel.toLowerCase()}, and{' '}
            {CONTENT_CONFIG.homeSupportTipLabel.toLowerCase()} for parents &amp; learners.
          </p>
        </div>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search student or roll no..."
          className="sm:w-64"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading students...</p>
      ) : (
        <Table
          columns={cols}
          data={students}
          rowKey={(s) => s.userId}
          emptyState={
            <EmptyState
              title="No assigned students yet"
              description="Students linked to your courses or profile will appear here."
              icon={<GraduationCap className="w-5 h-5" />}
            />
          }
        />
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Update Weekly Learning Milestone"
        subtitle={editing ? `${editing.studentName} (${editing.rollNo})` : ''}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              Save Milestone
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Level Label" htmlFor="ts-level">
              <Input
                id="ts-level"
                value={levelLabel}
                onChange={(e) => setLevelLabel(e.target.value)}
              />
            </FormField>
            <FormField label="Current Module" htmlFor="ts-module">
              <Input
                id="ts-module"
                value={currentModule}
                onChange={(e) => setCurrentModule(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Completed Units" htmlFor="ts-comp">
              <Input
                id="ts-comp"
                type="number"
                value={completedModules}
                onChange={(e) => setCompletedModules(e.target.value)}
              />
            </FormField>
            <FormField label="Total Units" htmlFor="ts-tot">
              <Input
                id="ts-tot"
                type="number"
                value={totalModules}
                onChange={(e) => setTotalModules(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label={CONTENT_CONFIG.focusTopicsLabel} htmlFor="ts-focus">
            <Textarea
              id="ts-focus"
              rows={2}
              value={focusTopics}
              onChange={(e) => setFocusTopics(e.target.value)}
            />
          </FormField>
          <FormField label={CONTENT_CONFIG.practiceTasksLabel} htmlFor="ts-practice">
            <Textarea
              id="ts-practice"
              rows={2}
              value={practiceTasks}
              onChange={(e) => setPracticeTasks(e.target.value)}
            />
          </FormField>
          <FormField label={CONTENT_CONFIG.homeSupportTipLabel} htmlFor="ts-tip">
            <Textarea
              id="ts-tip"
              rows={2}
              value={homeSupportTip}
              onChange={(e) => setHomeSupportTip(e.target.value)}
            />
          </FormField>
        </div>
      </Dialog>
    </Card>
  );
};

/* Parents Summary (derived safely from assigned student profiles) */
export const TeacherParentsSection: React.FC = () => {
  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'student-profiles', 'parents-view'],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>('/student-profiles?limit=100'),
  });

  const students = res?.data ?? [];

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Guardians &amp; Linked Students
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Parents automatically see your updated weekly milestone notes in their Parent Portal.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading roster...</p>
      ) : students.length === 0 ? (
        <EmptyState
          title="No assigned learners"
          description="Guardian summaries for your assigned students appear here."
          icon={<ShieldCheck className="w-5 h-5" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students.map((s) => (
            <div
              key={s.userId}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-tint)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">{s.studentName}</p>
                <Badge tone="slate">{s.rollNo}</Badge>
              </div>
              <p className="text-xs text-[var(--text-body)]">
                Course: <span className="font-semibold">{s.courseTitle || s.levelLabel}</span>
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Home Tip shared: {s.homeSupportTip || 'No weekly tip posted yet.'}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* Notices */
export const TeacherNoticesSection: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [courseId, setCourseId] = useState('');
  const [targetRole, setTargetRole] = useState<'student' | 'parent' | 'all'>('student');

  const { data: coursesRes } = useQuery({
    queryKey: ['teacher', 'courses', 'notices', user?.id],
    queryFn: () =>
      api.get<PaginatedResponse<CourseDTO>>(
        user?.role === 'teacher' && user.id
          ? `/courses?limit=50&instructorId=${encodeURIComponent(user.id)}`
          : '/courses?limit=50'
      ),
  });

  const assignedCourses = coursesRes?.data ?? [];
  const activeCourseId = courseId || assignedCourses[0]?.id || '';

  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'announcements'],
    queryFn: () => api.get<{ data: AnnouncementDTO[] }>('/announcements'),
  });

  const postMutation = useMutation({
    mutationFn: () => {
      if (!activeCourseId) {
        throw new Error('Assign at least one course before posting a class notice.');
      }
      return api.post('/announcements', {
        title,
        body,
        targetRole,
        courseId: activeCourseId,
        pinned: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
      queryClient.invalidateQueries({ queryKey: ['parent'] });
      setTitle('');
      setBody('');
      showToast('Notice published.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const notices = res?.data ?? [];

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[var(--accent-secondary)]" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Post Class Notice
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notice title"
            className="md:col-span-2"
          />
          <Select
            aria-label="Course for notice"
            value={activeCourseId}
            onChange={(e) => setCourseId(e.target.value)}
          >
            {assignedCourses.length === 0 ? (
              <option value="">No assigned courses</option>
            ) : (
              assignedCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))
            )}
          </Select>
          <Select
            aria-label="Notice audience"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value as 'student' | 'parent' | 'all')}
          >
            <option value="student">Students</option>
            <option value="parent">Parents</option>
            <option value="all">All Portals</option>
          </Select>
        </div>
        <Textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Announcement details, schedule reminders, or practice tips..."
        />
        <div className="flex justify-end">
          <Button
            variant="navy"
            loading={postMutation.isPending}
            disabled={!title.trim() || !body.trim() || !activeCourseId}
            onClick={() => postMutation.mutate()}
          >
            <Plus className="w-4 h-4" />
            <span>Publish Notice</span>
          </Button>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          Published Notices
        </h3>
        {isLoading ? (
          <p className="text-sm text-[var(--text-muted)]">Loading notices...</p>
        ) : notices.length === 0 ? (
          <EmptyState
            title="No notices yet"
            description="Published announcements will appear here."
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
                  <Badge tone={n.targetRole === 'all' ? 'amber' : 'slate'}>
                    {n.targetRole}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-body)]">{n.body}</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {formatDateShort(n.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

/* Fees (Read-Only) */
export const TeacherFeesReadOnlySection: React.FC = () => {
  const [receiptInvoiceId, setReceiptInvoiceId] = useState<string | null>(null);

  const { data: res, isLoading } = useQuery({
    queryKey: ['teacher', 'invoices'],
    queryFn: () => api.get<PaginatedResponse<InvoiceDTO>>('/invoices?limit=50'),
  });

  const invoices = res?.data ?? [];

  const cols: ColumnDef<InvoiceDTO>[] = [
    {
      key: 'receipt',
      header: 'Receipt No',
      render: (i) => <span className="font-mono text-xs font-bold">{i.receiptNo}</span>,
    },
    {
      key: 'student',
      header: 'Student',
      render: (i) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{i.studentName}</p>
          <p className="text-xs text-[var(--text-muted)]">{i.courseTitle || i.description}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (i) => <span className="font-bold">{formatCurrencyInr(i.amountInr)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => (
        <Badge
          tone={i.status === 'paid' ? 'green' : i.status === 'pending' ? 'amber' : 'slate'}
        >
          {i.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (i) => (
        <Button size="sm" variant="outline" onClick={() => setReceiptInvoiceId(i.id)}>
          <Receipt className="w-3.5 h-3.5" />
          <span>Receipt</span>
        </Button>
      ),
    },
  ];

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Tuition &amp; Fee Status (Read-Only)
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          Tuition billing is managed by the administration desk. Faculty have read-only access.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading tuition records...</p>
      ) : (
        <Table
          columns={cols}
          data={invoices}
          rowKey={(i) => i.id}
          emptyState={
            <EmptyState
              title="No tuition records"
              description="Tuition invoices appear here."
              icon={<IndianRupee className="w-5 h-5" />}
            />
          }
        />
      )}

      <OfficialReceiptModal
        invoiceId={receiptInvoiceId}
        onClose={() => setReceiptInvoiceId(null)}
      />
    </Card>
  );
};
