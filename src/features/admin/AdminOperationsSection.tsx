import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Plus, Receipt, Trash2 } from 'lucide-react';
import type {
  AnnouncementDTO,
  CourseDTO,
  HeroSlideDTO,
  InvoiceDTO,
  PaginatedResponse,
  SessionDTO,
  SiteSettingsDTO,
  StudentProfileDTO,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { formatCurrencyInr } from '../../config/content';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { Table } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';
import { OfficialReceiptModal } from '../portal/OfficialReceiptModal';

export const AdminFeesSection: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [receiptInvoiceId, setReceiptInvoiceId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');

  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [amount, setAmount] = useState('15000');
  const [desc, setDesc] = useState('Monthly Tuition Installment');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [invStatus, setInvStatus] = useState<'pending' | 'paid'>('pending');

  const { data: invRes } = useQuery({
    queryKey: ['invoices', 'admin', statusFilter],
    queryFn: () =>
      api.get<PaginatedResponse<InvoiceDTO>>(`/invoices?status=${statusFilter}&limit=100`),
  });
  const { data: studentsRes } = useQuery({
    queryKey: ['student-profiles', 'fees'],
    queryFn: () =>
      api.get<PaginatedResponse<StudentProfileDTO>>('/student-profiles?limit=100'),
  });
  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'fees'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100'),
  });

  const invoices = invRes?.data ?? [];

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/invoices', {
        studentId: studentId || studentsRes?.data[0]?.userId,
        courseId: courseId || null,
        amountInr: Number(amount) || 1000,
        status: invStatus,
        description: desc.trim(),
        dueDate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      showToast('Invoice created.');
      setCreateOpen(false);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/invoices/${id}`, { status: 'paid' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      showToast('Payment recorded.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Fees &amp; Payments
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Track invoices, record tuition payments, open printable receipts, and export CSV.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'paid' | 'pending')}
            className="w-36"
          >
            <option value="all">All Invoices</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </Select>
          <a href="/api/v1/invoices/export">
            <Button variant="outline" size="sm">
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </Button>
          </a>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>New Invoice</span>
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <Table
          data={invoices}
          rowKey={(i) => i.id}
          columns={[
            {
              key: 'receipt',
              header: 'RECEIPT & STUDENT',
              render: (i) => (
                <div>
                  <p className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    {i.receiptNo}
                  </p>
                  <p className="text-xs font-semibold">{i.studentName}</p>
                </div>
              ),
            },
            {
              key: 'desc',
              header: 'DESCRIPTION',
              render: (i) => (
                <div>
                  <p className="text-xs font-bold">{i.description}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Due: {i.dueDate}</p>
                </div>
              ),
            },
            {
              key: 'amount',
              header: 'AMOUNT',
              render: (i) => (
                <span className="font-bold text-[var(--accent-primary)] tabular-nums">
                  {formatCurrencyInr(i.amountInr)}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'STATUS',
              render: (i) => (
                <Badge tone={i.status === 'paid' ? 'green' : 'amber'}>{i.status}</Badge>
              ),
            },
            {
              key: 'actions',
              header: 'ACTIONS',
              render: (i) => (
                <div className="flex items-center gap-2">
                  {i.status === 'pending' && (
                    <Button
                      size="sm"
                      variant="green"
                      onClick={() => markPaidMutation.mutate(i.id)}
                    >
                      Mark Paid
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setReceiptInvoiceId(i.id)}
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </Button>
                </div>
              ),
            },
          ]}
          emptyState={
            <EmptyState
              title="No invoices found"
              description="Create a student tuition invoice to track payments."
            />
          }
        />
      </Card>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Tuition Invoice"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <FormField label="Student" htmlFor="inv-st" required>
            <Select
              id="inv-st"
              value={studentId || studentsRes?.data[0]?.userId || ''}
              onChange={(e) => setStudentId(e.target.value)}
            >
              {(studentsRes?.data ?? []).map((s) => (
                <option key={s.userId} value={s.userId}>
                  {s.studentName} ({s.rollNo})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Course (Optional)" htmlFor="inv-course">
            <Select
              id="inv-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">General</option>
              {(coursesRes?.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Amount (INR)" htmlFor="inv-amt" required>
              <Input
                id="inv-amt"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Status" htmlFor="inv-status">
              <Select
                id="inv-status"
                value={invStatus}
                onChange={(e) => setInvStatus(e.target.value as 'pending' | 'paid')}
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Description" htmlFor="inv-desc" required>
            <Input
              id="inv-desc"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Due Date" htmlFor="inv-due" required>
            <Input
              id="inv-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="navy" loading={createMutation.isPending}>
              Create Invoice
            </Button>
          </div>
        </form>
      </Dialog>

      <OfficialReceiptModal
        invoiceId={receiptInvoiceId}
        onClose={() => setReceiptInvoiceId(null)}
      />
    </div>
  );
};

export const AdminNoticesSection: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetRole, setTargetRole] = useState<
    'all' | 'teacher' | 'student' | 'parent' | 'admin'
  >('all');

  const { data } = useQuery({
    queryKey: ['announcements', 'admin'],
    queryFn: () => api.get<PaginatedResponse<AnnouncementDTO>>('/announcements?limit=50'),
  });

  const postMutation = useMutation({
    mutationFn: () => api.post('/announcements', { title, body, targetRole }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      showToast('Notice published.');
      setTitle('');
      setBody('');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      showToast('Notice deleted.');
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Notice Board
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postMutation.mutate();
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-5">
            <FormField label="Notice Title" htmlFor="nt-title" required>
              <Input
                id="nt-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Weekend Showcase & Assessment Dates"
                required
              />
            </FormField>
          </div>
          <div className="md:col-span-4">
            <FormField label="Target Audience" htmlFor="nt-role">
              <Select
                id="nt-role"
                value={targetRole}
                onChange={(e) =>
                  setTargetRole(
                    e.target.value as 'all' | 'teacher' | 'student' | 'parent' | 'admin'
                  )
                }
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="parent">Parents</option>
                <option value="teacher">Teachers / Faculty</option>
                <option value="admin">Admins</option>
              </Select>
            </FormField>
          </div>
          <div className="md:col-span-3">
            <Button
              type="submit"
              variant="navy"
              loading={postMutation.isPending}
              className="w-full"
            >
              Publish Notice
            </Button>
          </div>
          <div className="md:col-span-12">
            <FormField label="Message Body" htmlFor="nt-body" required>
              <Textarea
                id="nt-body"
                rows={2}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </FormField>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {(data?.data ?? []).map((n) => (
          <Card key={n.id} className="p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge tone="amber">{n.targetRole.toUpperCase()}</Badge>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">{n.title}</h2>
              </div>
              <p className="text-xs text-[var(--text-body)] leading-relaxed">{n.body}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="text-[var(--danger-text)]"
              onClick={() => deleteMutation.mutate(n.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminHeroSlidesSection: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [pill, setPill] = useState('D2 LEARNING ROOT ACADEMY');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('/media/hero_academy_workspace-1024w.webp');

  const { data } = useQuery({
    queryKey: ['hero-slides', 'admin'],
    queryFn: () => api.get<{ data: HeroSlideDTO[] }>('/hero-slides?all=true'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post('/hero-slides', {
        pill,
        title,
        subtitle,
        imageUrl,
        primaryLabel: 'Find a Course',
        primaryLink: '/courses/students',
        secondaryLabel: 'Portal Login',
        secondaryLink: '/login',
        sortOrder: (data?.data.length ?? 0) + 1,
        isActive: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-slides'] });
      showToast('Hero slide added.');
      setTitle('');
      setSubtitle('');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/hero-slides/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-slides'] });
      showToast('Slide removed.');
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Homepage Hero Slides
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <FormField label="Pill Label" htmlFor="hs-pill" required>
            <Input
              id="hs-pill"
              value={pill}
              onChange={(e) => setPill(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Image Path / URL" htmlFor="hs-img" required>
            <Input
              id="hs-img"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Headline" htmlFor="hs-title" required>
            <Input
              id="hs-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Subtitle" htmlFor="hs-sub" required>
            <Input
              id="hs-sub"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              required
            />
          </FormField>
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" variant="navy" loading={createMutation.isPending}>
              Add Hero Slide
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data?.data ?? []).map((slide) => (
          <Card key={slide.id} className="p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <Badge tone="coral">{slide.pill}</Badge>
              <h2 className="text-base font-bold text-[var(--text-primary)]">{slide.title}</h2>
              <p className="text-xs text-[var(--text-muted)]">{slide.subtitle}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="text-[var(--danger-text)]"
              onClick={() => deleteMutation.mutate(slide.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminClassesSection: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['sessions', 'admin'],
    queryFn: () => api.get<PaginatedResponse<SessionDTO>>('/sessions?limit=100'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      showToast('Live session removed.');
    },
  });

  return (
    <Card className="p-6 space-y-4">
      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
        Classes &amp; Live Sessions
      </h1>
      <Table
        data={data?.data ?? []}
        rowKey={(s) => s.id}
        columns={[
          {
            key: 'title',
            header: 'SESSION',
            render: (s) => (
              <div>
                <p className="font-bold text-[var(--text-primary)]">{s.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{s.courseTitle}</p>
              </div>
            ),
          },
          {
            key: 'date',
            header: 'DATE & DURATION',
            render: (s) => (
              <span className="text-xs font-semibold">
                {new Date(s.sessionDate).toLocaleString()} · {s.durationMinutes} min
              </span>
            ),
          },
          {
            key: 'meeting',
            header: 'MEETING LINK',
            render: (s) =>
              s.meetingUrl ? (
                <a
                  href={s.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[var(--accent-primary)] underline"
                >
                  Open Link
                </a>
              ) : (
                '—'
              ),
          },
          {
            key: 'action',
            header: 'ACTION',
            render: (s) => (
              <Button
                size="sm"
                variant="ghost"
                className="text-red-600"
                onClick={() => deleteMutation.mutate(s.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            ),
          },
        ]}
        emptyState={
          <EmptyState
            title="No live classes scheduled"
            description="Teachers and administrators can schedule live classes for batches or individual learners."
          />
        }
      />
    </Card>
  );
};

export const AdminSettingsSection: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get<{ data: SiteSettingsDTO }>('/settings'),
  });

  const [form, setForm] = useState<SiteSettingsDTO | null>(null);

  useEffect(() => {
    if (data?.data) setForm(data.data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => api.put('/settings', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showToast('Site settings saved.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  if (!form) return null;

  return (
    <Card className="p-6 space-y-5">
      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
        Site Content &amp; Platform Settings
      </h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="space-y-4 max-w-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Academy Name" htmlFor="st-name">
            <Input
              id="st-name"
              value={form.academyName}
              onChange={(e) => setForm({ ...form, academyName: e.target.value })}
            />
          </FormField>
          <FormField label="Support Email" htmlFor="st-email">
            <Input
              id="st-email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            />
          </FormField>
          <FormField label="Support Phone" htmlFor="st-phone">
            <Input
              id="st-phone"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            />
          </FormField>
          <FormField label="WhatsApp Number (digits)" htmlFor="st-wa">
            <Input
              id="st-wa"
              value={form.whatsappNumber ?? ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </FormField>
        </div>

        <FormField label="Campus Address" htmlFor="st-addr">
          <Textarea
            id="st-addr"
            rows={2}
            value={form.campusAddress}
            onChange={(e) => setForm({ ...form, campusAddress: e.target.value })}
          />
        </FormField>

        <label className="flex items-center gap-2.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer">
          <input
            type="checkbox"
            checked={form.enableParentPortal ?? true}
            onChange={(e) => setForm({ ...form, enableParentPortal: e.target.checked })}
            className="w-4 h-4 rounded"
          />
          <span>Enable Parent Portal (ENABLE_PARENT_PORTAL)</span>
        </label>

        <Button type="submit" variant="navy" loading={saveMutation.isPending}>
          Save Settings
        </Button>
      </form>
    </Card>
  );
};
