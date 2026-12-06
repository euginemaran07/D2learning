import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  Lock,
  Plus,
  Send,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  ClassTimingDTO,
  CounselingRequestDTO,
  CourseAudience,
  CourseDTO,
  CourseRegistrationDTO,
  DocumentDTO,
  PaginatedResponse,
} from '@shared/types/domain';
import { api, getErrorMessage } from '../../lib/api';
import { CONTENT_CONFIG, formatCurrencyInr } from '../../config/content';
import { SecureDocumentModal } from '../../components/SecureDocumentModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { SearchInput } from '../../components/ui/SearchInput';
import { Table, type ColumnDef } from '../../components/ui/Table';
import { Tabs } from '../../components/ui/Tabs';
import { useToast } from '../../components/ui/Toast';
import { SendDocumentModal } from '../portal/SendDocumentModal';

type HubTab = 'DEMO_BOOKINGS' | 'ADMISSIONS' | 'COURSES' | 'DOCUMENTS' | 'TIMINGS';

interface AdminCourseManagementSectionProps {
  onOpenUpload: () => void;
  defaultTab?: HubTab;
}

export const AdminCourseManagementSection: React.FC<AdminCourseManagementSectionProps> = ({
  onOpenUpload,
  defaultTab = 'ADMISSIONS',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const rawTab = searchParams.get('tab') as HubTab | null;
  const activeTab: HubTab =
    rawTab &&
    ['DEMO_BOOKINGS', 'ADMISSIONS', 'COURSES', 'DOCUMENTS', 'TIMINGS'].includes(rawTab)
      ? rawTab
      : defaultTab;

  const setTab = (tab: HubTab) => setSearchParams({ tab });

  // Filters
  const [regSearch, setRegSearch] = useState('');
  const [regStatus, setRegStatus] = useState('all');
  const [regProgram, setRegProgram] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | CourseAudience>('all');

  // Modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseDTO | null>(null);
  const [timingModalOpen, setTimingModalOpen] = useState(false);
  const [viewDoc, setViewDoc] = useState<DocumentDTO | null>(null);
  const [sendDoc, setSendDoc] = useState<DocumentDTO | null>(null);
  const [noteTarget, setNoteTarget] = useState<CourseRegistrationDTO | null>(null);
  const [noteText, setNoteText] = useState('');

  // Course form state
  const [cTitle, setCTitle] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cLevelCode, setCLevelCode] = useState('LEVEL_1');
  const [cAudience, setCAudience] = useState<CourseAudience>('students');
  const [cPrice, setCPrice] = useState('2000');
  const [cPriceUnit, setCPriceUnit] = useState('/ mo');
  const [cTarget, setCTarget] = useState('Students & Beginners');
  const [cDuration, setCDuration] = useState('12 Weeks');
  const [cWeekly, setCWeekly] = useState('3 Sessions / Week');
  const [cFormat, setCFormat] = useState('1-on-1 & Small Cohorts');
  const [cDescription, setCDescription] = useState('');
  const [cTopics, setCTopics] = useState(
    'Foundations, Core Architecture, Production Labs, Project Review'
  );
  const [cStatus, setCStatus] = useState<'published' | 'draft'>('published');

  // Timing form state
  const [tDay, setTDay] = useState('Sat & Sun');
  const [tStart, setTStart] = useState('10:00 AM');
  const [tEnd, setTEnd] = useState('12:00 PM');
  const [tCourseId, setTCourseId] = useState('');
  const [tCapacity, setTCapacity] = useState('25');

  // Queries
  const { data: demoRes } = useQuery({
    queryKey: ['counseling', 'hub'],
    queryFn: () => api.get<PaginatedResponse<CounselingRequestDTO>>('/counseling?limit=100'),
  });
  const { data: regRes } = useQuery({
    queryKey: ['registrations', 'hub', regSearch, regStatus, regProgram],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: '100' });
      if (regSearch.trim()) qs.set('search', regSearch.trim());
      if (regStatus !== 'all') qs.set('status', regStatus);
      if (regProgram !== 'all') qs.set('courseId', regProgram);
      return api.get<PaginatedResponse<CourseRegistrationDTO>>(
        `/registrations?${qs.toString()}`
      );
    },
  });
  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'hub'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100&status=all'),
  });
  const { data: docsRes } = useQuery({
    queryKey: ['documents', 'hub'],
    queryFn: () => api.get<PaginatedResponse<DocumentDTO>>('/documents?limit=100'),
  });
  const { data: timingsRes } = useQuery({
    queryKey: ['class-timings', 'hub'],
    queryFn: () => api.get<PaginatedResponse<ClassTimingDTO>>('/class-timings?limit=100'),
  });

  const demos = demoRes?.data ?? [];
  const registrations = regRes?.data ?? [];
  const courses = coursesRes?.data ?? [];
  const docs = docsRes?.data ?? [];
  const timings = timingsRes?.data ?? [];

  const filteredCourses =
    audienceFilter === 'all'
      ? courses
      : courses.filter((c) => (c.audience ?? 'students') === audienceFilter);

  const openCourseForm = (course?: CourseDTO) => {
    if (course) {
      setEditingCourse(course);
      setCTitle(course.title);
      setCSlug(course.slug);
      setCLevelCode(course.levelCode ?? 'LEVEL_1');
      setCAudience(course.audience ?? 'students');
      setCPrice(String(course.priceInr));
      setCPriceUnit(course.priceUnit ?? '/ mo');
      setCTarget(course.targetAudience ?? 'Students & Beginners');
      setCDuration(course.durationLabel);
      setCWeekly(course.weeklySchedule ?? '3 Sessions / Week');
      setCFormat(course.formatLabel ?? '1-on-1 & Small Cohorts');
      setCDescription(course.description);
      setCTopics(course.syllabus.join(', '));
      setCStatus(course.status);
    } else {
      setEditingCourse(null);
      setCTitle('');
      setCSlug('');
      setCLevelCode('LEVEL_1');
      setCAudience('students');
      setCPrice('2000');
      setCPriceUnit('/ mo');
      setCTarget('Students & Beginners');
      setCDuration('12 Weeks');
      setCWeekly('3 Sessions / Week');
      setCFormat('1-on-1 & Small Cohorts');
      setCDescription('');
      setCTopics('Foundations, Core Architecture, Production Labs, Project Review');
      setCStatus('published');
    }
    setCourseModalOpen(true);
  };

  const saveCourseMutation = useMutation({
    mutationFn: () => {
      const topics = cTopics
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 2);
      const slug =
        cSlug.trim() ||
        cTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      const payload = {
        title: cTitle.trim(),
        slug,
        description: cDescription.trim() || `${cTitle.trim()} structured curriculum`,
        category: 'Programming & Dev' as const,
        level: 'Beginner' as const,
        instructorName: 'Arun Kumar',
        instructorRole: 'Lead Educator',
        durationLabel: cDuration.trim(),
        durationBucket: '1-3 Months' as const,
        lessonsLabel: '42 Modules',
        priceInr: Number(cPrice) || 0,
        isFree: Number(cPrice) === 0,
        isNew: true,
        imageUrl: '/media/course_fullstack_ai-1024w.webp',
        syllabus: topics.length > 0 ? topics : ['Core Module 1', 'Core Module 2'],
        outcomes: ['Real project mastery', 'Verified milestone completion'],
        levelCode: cLevelCode.trim(),
        audience: cAudience,
        targetAudience: cTarget.trim(),
        weeklySchedule: cWeekly.trim(),
        formatLabel: cFormat.trim(),
        priceUnit: cPriceUnit.trim(),
        modulesCount: 42,
        status: cStatus,
      };
      return editingCourse
        ? api.patch(`/courses/${editingCourse.id}`, payload)
        : api.post('/courses', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      showToast(editingCourse ? 'Course updated.' : 'Course added to catalog.');
      setCourseModalOpen(false);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/courses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      showToast('Course removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const updateRegMutation = useMutation({
    mutationFn: ({
      id,
      status,
      notes,
    }: {
      id: string;
      status?: string;
      notes?: string | null;
    }) => api.patch(`/registrations/${id}`, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      showToast('Registration updated.');
      setNoteTarget(null);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const convertRegMutation = useMutation({
    mutationFn: (id: string) =>
      api.post<{ data: { rollNo: string } }>(`/registrations/${id}/convert`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      showToast(`Converted to student (${res.data.rollNo}).`);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const updateDemoMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/counseling/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counseling'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      showToast('Inquiry status updated.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const createTimingMutation = useMutation({
    mutationFn: () =>
      api.post('/class-timings', {
        dayOfWeek: tDay,
        startTime: tStart,
        endTime: tEnd,
        courseId: tCourseId || courses[0]?.id,
        capacity: Number(tCapacity) || 25,
        isActive: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['class-timings'] });
      showToast('Class timing created.');
      setTimingModalOpen(false);
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteTimingMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/class-timings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['class-timings'] });
      showToast('Class timing removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteDocMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      showToast('Document deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const registrationColumns: ColumnDef<CourseRegistrationDTO>[] = [
    {
      key: 'lead',
      header: 'PARENT & STUDENT / LEARNER',
      render: (r) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{r.parentName}</p>
          <p className="text-xs text-[var(--text-body)]">
            {CONTENT_CONFIG.studentPrefixLabel}: {r.studentName}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {r.email} · {r.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'program',
      header: 'PROGRAM LEVEL',
      render: (r) => (
        <div>
          <Badge tone="navy">{r.programLevel}</Badge>
          {r.courseTitle && (
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{r.courseTitle}</p>
          )}
        </div>
      ),
    },
    {
      key: 'batch',
      header: 'BATCH PREFERENCE',
      render: (r) => <span className="text-xs">{r.batchPreference}</span>,
    },
    {
      key: 'status',
      header: 'STATUS',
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
      key: 'notes',
      header: 'NOTES',
      render: (r) => (
        <span
          className="text-xs text-[var(--text-muted)] max-w-[180px] block truncate"
          title={r.notes ?? ''}
        >
          {r.notes ?? '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {r.status !== 'approved' && r.status !== 'converted' && (
            <Button
              size="sm"
              variant="green"
              onClick={() => updateRegMutation.mutate({ id: r.id, status: 'approved' })}
            >
              Approve
            </Button>
          )}
          {r.status !== 'rejected' && r.status !== 'converted' && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => updateRegMutation.mutate({ id: r.id, status: 'rejected' })}
            >
              Reject
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setNoteTarget(r);
              setNoteText(r.notes ?? '');
            }}
          >
            Note
          </Button>
          {r.status !== 'converted' && (
            <Button
              size="sm"
              variant="navy"
              onClick={() => convertRegMutation.mutate(r.id)}
              loading={convertRegMutation.isPending}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Convert</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  const demoColumns: ColumnDef<CounselingRequestDTO>[] = [
    {
      key: 'caller',
      header: 'CONTACT / LEARNER',
      render: (d) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{d.fullName}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {CONTENT_CONFIG.studentPrefixLabel}: {d.studentName ?? d.fullName} · {d.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'track',
      header: 'TRACK & LEVEL',
      render: (d) => (
        <div>
          <Badge tone="teal">{d.levelCode ?? 'LEVEL_1'}</Badge>
          <p className="text-xs text-[var(--text-muted)] mt-1">{d.track}</p>
        </div>
      ),
    },
    {
      key: 'slot',
      header: 'PREFERRED SLOT',
      render: (d) => <span className="text-xs font-semibold">{d.preferredSlot}</span>,
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (d) => (
        <Badge
          tone={
            d.status === 'completed' ? 'green' : d.status === 'cancelled' ? 'red' : 'amber'
          }
        >
          {d.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'ACTION',
      render: (d) => (
        <div className="flex items-center gap-1.5">
          {d.status === 'new' && (
            <Button
              size="sm"
              variant="navy"
              onClick={() => updateDemoMutation.mutate({ id: d.id, status: 'scheduled' })}
            >
              Schedule
            </Button>
          )}
          {d.status !== 'completed' && (
            <Button
              size="sm"
              variant="green"
              onClick={() => updateDemoMutation.mutate({ id: d.id, status: 'completed' })}
            >
              Complete
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Card (Screenshot 3 & 4) */}
      <Card className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Badge tone="coral">Academy Content &amp; Leads Hub</Badge>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {CONTENT_CONFIG.courseManagementTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {CONTENT_CONFIG.courseManagementSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="sm" onClick={() => openCourseForm()}>
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={onOpenUpload}>
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTab('DOCUMENTS');
              onOpenUpload();
            }}
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Create Note</span>
          </Button>
        </div>
      </Card>

      {/* URL-Synced Pill Tabs */}
      <Tabs
        value={activeTab}
        onChange={setTab}
        items={[
          { id: 'DEMO_BOOKINGS', label: 'Demo Bookings', count: demos.length },
          { id: 'ADMISSIONS', label: 'Course Registrations', count: registrations.length },
          { id: 'COURSES', label: 'Courses & Programs', count: courses.length },
          { id: 'DOCUMENTS', label: 'Documents & Notes Hub', count: docs.length },
          { id: 'TIMINGS', label: 'Class Timings', count: timings.length },
        ]}
      />

      {activeTab === 'DEMO_BOOKINGS' && (
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Demo Bookings &amp; Counseling Inquiries
            </h2>
            <a href="/api/v1/counseling/export">
              <Button variant="outline" size="sm">
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </Button>
            </a>
          </div>
          <Table
            data={demos}
            columns={demoColumns}
            rowKey={(d) => d.id}
            emptyState={
              <EmptyState
                title="No demo bookings yet"
                description="Submitted trial demo bookings and inquiries appear here."
              />
            }
          />
        </Card>
      )}

      {activeTab === 'ADMISSIONS' && (
        <Card className="p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              <SearchInput
                value={regSearch}
                onChange={setRegSearch}
                placeholder="Search parent, student, email, or phone..."
                className="sm:w-72"
              />
              <Select
                value={regStatus}
                onChange={(e) => setRegStatus(e.target.value)}
                className="sm:w-44"
                aria-label="Filter registration status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="converted">Converted</option>
              </Select>
              <Select
                value={regProgram}
                onChange={(e) => setRegProgram(e.target.value)}
                className="sm:w-52"
                aria-label="Filter course program"
              >
                <option value="all">All Course Programs</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>

            <a href="/api/v1/registrations/export">
              <Button variant="outline" size="sm">
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </Button>
            </a>
          </div>

          <Table
            data={registrations}
            columns={registrationColumns}
            rowKey={(r) => r.id}
            emptyState={
              <EmptyState
                title="No course registrations found matching filters."
                description="Adjust your search term or status filters to view leads."
              />
            }
          />
        </Card>
      )}

      {/* Courses & Programs 2-col Grid */}
      {activeTab === 'COURSES' && (
        <Card className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Active Course Curriculum
            </h2>
            <Button variant="primary" size="sm" onClick={() => openCourseForm()}>
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              FILTER BY:
            </span>
            {(
              [
                { id: 'all', label: `All Courses (${courses.length})` },
                {
                  id: 'students',
                  label: `Students (${courses.filter((c) => (c.audience ?? 'students') === 'students').length})`,
                },
                {
                  id: 'professionals',
                  label: `Professionals (${courses.filter((c) => c.audience === 'professionals').length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAudienceFilter(f.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  audienceFilter === f.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--surface-tint)] text-[var(--text-body)] hover:bg-[var(--surface-tint-hover)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="navy">{c.levelCode ?? 'LEVEL_1'}</Badge>
                      <Badge tone={c.audience === 'professionals' ? 'purple' : 'teal'}>
                        {c.audience === 'professionals' ? 'Professionals' : 'Students'}
                      </Badge>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {c.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-3 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-[var(--accent-primary)] text-xs font-bold tabular-nums">
                      {c.isFree
                        ? 'Free'
                        : `From ${formatCurrencyInr(c.priceInr)} ${c.priceUnit ?? '/ mo'}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => openCourseForm(c)}
                      aria-label={`Edit ${c.title}`}
                      className="p-2 rounded-xl border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-tint)]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCourseMutation.mutate(c.id)}
                      aria-label={`Delete ${c.title}`}
                      className="p-2 rounded-xl border border-[var(--danger-border)] text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Tinted Metadata Box */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-subtle)] p-3.5 text-xs">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      {CONTENT_CONFIG.targetAudienceLabel}
                    </p>
                    <p className="font-bold text-[var(--text-primary)] mt-0.5 truncate">
                      {c.targetAudience ?? c.level}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Duration
                    </p>
                    <p className="font-bold text-[var(--text-primary)] mt-0.5">
                      {c.durationLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Weekly
                    </p>
                    <p className="font-bold text-[var(--text-primary)] mt-0.5 truncate">
                      {c.weeklySchedule ?? '3 Sessions / Week'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Format
                    </p>
                    <p className="font-bold text-[var(--text-primary)] mt-0.5 truncate">
                      {c.formatLabel ?? '1-on-1 & Cohort'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      CURRICULUM TOPICS ({c.syllabus.length})
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-primary)]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {c.status === 'published' ? 'ACTIVE IN CATALOG' : 'DRAFT'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {c.syllabus.map((t, i) => (
                      <span
                        key={`${c.id}-topic-${i}`}
                        className="px-2.5 py-1 rounded-full bg-[var(--surface-tint)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'DOCUMENTS' && (
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Documents &amp; Notes Hub
            </h2>
            <Button variant="secondary" size="sm" onClick={onOpenUpload}>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </Button>
          </div>

          {docs.length === 0 ? (
            <EmptyState
              title="No documents uploaded yet"
              description="Upload PDF worksheets or notes to distribute securely to students or publish publicly."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-[var(--border-subtle)] p-4 flex flex-col justify-between gap-3 bg-[var(--surface-tint)]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Badge tone="teal">{doc.docType}</Badge>
                        <Badge tone={doc.visibility === 'public' ? 'green' : 'navy'}>
                          {doc.visibility}
                        </Badge>
                      </div>
                      {doc.webViewOnly && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-secondary)]">
                          <Lock className="w-3 h-3" /> Web View Only
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Recipients: {doc.recipientCount ?? 0} · Logged Views:{' '}
                      {doc.viewsCount ?? 0}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <Button size="sm" variant="outline" onClick={() => setViewDoc(doc)}>
                      <Eye className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      <span>View in Web</span>
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => setSendDoc(doc)}>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteDocMutation.mutate(doc.id)}
                      className="text-[var(--danger-text)] ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'TIMINGS' && (
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Class Timings &amp; Weekly Slots
            </h2>
            <Button variant="primary" size="sm" onClick={() => setTimingModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Add Timing Slot</span>
            </Button>
          </div>
          <Table
            data={timings}
            rowKey={(t) => t.id}
            columns={[
              {
                key: 'day',
                header: 'DAY & TIME',
                render: (t) => (
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{t.dayOfWeek}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {t.startTime} – {t.endTime}
                    </p>
                  </div>
                ),
              },
              {
                key: 'course',
                header: 'COURSE',
                render: (t) => <span className="text-xs font-semibold">{t.courseTitle}</span>,
              },
              {
                key: 'capacity',
                header: 'CAPACITY',
                render: (t) => <Badge tone="navy">{t.capacity} seats</Badge>,
              },
              {
                key: 'actions',
                header: 'ACTIONS',
                render: (t) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() => deleteTimingMutation.mutate(t.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                ),
              },
            ]}
            emptyState={
              <EmptyState
                title="No class timings configured"
                description="Add recurring class timings for courses and batches."
              />
            }
          />
        </Card>
      )}

      {/* Course Add/Edit Dialog */}
      <Dialog
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Add Course'}
        subtitle="Manage catalog course card & syllabus"
        maxWidthClass="max-w-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCourseMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Course Title" htmlFor="cm-title" required>
              <Input
                id="cm-title"
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                required
              />
            </FormField>
            <FormField label="URL Slug (Optional)" htmlFor="cm-slug">
              <Input
                id="cm-slug"
                value={cSlug}
                onChange={(e) => setCSlug(e.target.value)}
                placeholder="auto-generated-from-title"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Level Code" htmlFor="cm-lvl">
              <Input
                id="cm-lvl"
                value={cLevelCode}
                onChange={(e) => setCLevelCode(e.target.value)}
              />
            </FormField>
            <FormField label="Audience" htmlFor="cm-aud">
              <Select
                id="cm-aud"
                value={cAudience}
                onChange={(e) => setCAudience(e.target.value as CourseAudience)}
              >
                <option value="students">Students</option>
                <option value="professionals">Professionals</option>
              </Select>
            </FormField>
            <FormField label="Status" htmlFor="cm-status">
              <Select
                id="cm-status"
                value={cStatus}
                onChange={(e) => setCStatus(e.target.value as 'published' | 'draft')}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Price (INR)" htmlFor="cm-price">
              <Input
                id="cm-price"
                type="number"
                value={cPrice}
                onChange={(e) => setCPrice(e.target.value)}
              />
            </FormField>
            <FormField label="Price Unit" htmlFor="cm-unit">
              <Input
                id="cm-unit"
                value={cPriceUnit}
                onChange={(e) => setCPriceUnit(e.target.value)}
              />
            </FormField>
            <FormField label="Duration" htmlFor="cm-dur">
              <Input
                id="cm-dur"
                value={cDuration}
                onChange={(e) => setCDuration(e.target.value)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label={CONTENT_CONFIG.targetAudienceLabel} htmlFor="cm-target">
              <Input
                id="cm-target"
                value={cTarget}
                onChange={(e) => setCTarget(e.target.value)}
              />
            </FormField>
            <FormField label="Weekly Schedule" htmlFor="cm-weekly">
              <Input
                id="cm-weekly"
                value={cWeekly}
                onChange={(e) => setCWeekly(e.target.value)}
              />
            </FormField>
            <FormField label="Format" htmlFor="cm-format">
              <Input
                id="cm-format"
                value={cFormat}
                onChange={(e) => setCFormat(e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="cm-desc" required>
            <Textarea
              id="cm-desc"
              rows={2}
              value={cDescription}
              onChange={(e) => setCDescription(e.target.value)}
              required
            />
          </FormField>

          <FormField label="Curriculum Topics (Comma-separated)" htmlFor="cm-topics">
            <Textarea
              id="cm-topics"
              rows={2}
              value={cTopics}
              onChange={(e) => setCTopics(e.target.value)}
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="navy" loading={saveCourseMutation.isPending}>
              {editingCourse ? 'Save Course' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Timing Modal */}
      <Dialog
        open={timingModalOpen}
        onClose={() => setTimingModalOpen(false)}
        title="Add Class Timing Slot"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createTimingMutation.mutate();
          }}
          className="space-y-4"
        >
          <FormField label="Course" htmlFor="tm-course" required>
            <Select
              id="tm-course"
              value={tCourseId || courses[0]?.id || ''}
              onChange={(e) => setTCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Day Pattern" htmlFor="tm-day" required>
            <Input
              id="tm-day"
              value={tDay}
              onChange={(e) => setTDay(e.target.value)}
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Time" htmlFor="tm-start" required>
              <Input
                id="tm-start"
                value={tStart}
                onChange={(e) => setTStart(e.target.value)}
                required
              />
            </FormField>
            <FormField label="End Time" htmlFor="tm-end" required>
              <Input
                id="tm-end"
                value={tEnd}
                onChange={(e) => setTEnd(e.target.value)}
                required
              />
            </FormField>
          </div>
          <FormField label="Capacity" htmlFor="tm-cap">
            <Input
              id="tm-cap"
              type="number"
              value={tCapacity}
              onChange={(e) => setTCapacity(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTimingModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="navy" loading={createTimingMutation.isPending}>
              Save Slot
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Registration Note Dialog */}
      <Dialog
        open={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title={`Lead Notes: ${noteTarget?.studentName ?? ''}`}
      >
        <div className="space-y-4">
          <Textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Follow-up notes..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNoteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              loading={updateRegMutation.isPending}
              onClick={() =>
                noteTarget &&
                updateRegMutation.mutate({ id: noteTarget.id, notes: noteText.trim() || null })
              }
            >
              Save Note
            </Button>
          </div>
        </div>
      </Dialog>

      <SecureDocumentModal document={viewDoc} onClose={() => setViewDoc(null)} />
      <SendDocumentModal document={sendDoc} onClose={() => setSendDoc(null)} />
    </div>
  );
};
