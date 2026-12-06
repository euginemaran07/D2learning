import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import type {
  BatchDTO,
  CourseCategory,
  CourseDTO,
  DurationBucket,
  MentorDTO,
  PaginatedResponse,
  ProgramDTO,
  PublishStatus,
  SkillLevel,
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
import { formatInr } from '../../lib/format';
import { statusTone } from '../portal/statusTone';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const CATEGORIES: CourseCategory[] = [
  'Programming & Dev',
  'Data Science & AI',
  'Electronics & IoT',
  'Academic Foundation',
  'Skill & Career Dev',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
const DURATION_BUCKETS: DurationBucket[] = ['1-4 Weeks', '1-3 Months', '3+ Months'];

export const AdminCatalogTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [subTab, setSubTab] = useState<'courses' | 'batches' | 'programs' | 'mentors'>(
    'courses'
  );

  // Data queries
  const { data: coursesData } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=100&status=all'),
  });
  const { data: teachersData } = useQuery({
    queryKey: ['admin-teachers'],
    queryFn: () => api.get<PaginatedResponse<UserDTO>>('/users?role=teacher&limit=100'),
  });
  const { data: batchesData } = useQuery({
    queryKey: ['admin-batches'],
    queryFn: () => api.get<PaginatedResponse<BatchDTO>>('/batches?limit=100'),
    enabled: subTab === 'batches',
  });
  const { data: programsData } = useQuery({
    queryKey: ['admin-programs'],
    queryFn: () => api.get<PaginatedResponse<ProgramDTO>>('/programs?limit=100&status=all'),
    enabled: subTab === 'programs',
  });
  const { data: mentorsData } = useQuery({
    queryKey: ['admin-mentors'],
    queryFn: () => api.get<PaginatedResponse<MentorDTO>>('/mentors?limit=100'),
    enabled: subTab === 'mentors',
  });

  const teachers = teachersData?.data ?? [];
  const courses = coursesData?.data ?? [];

  // Course modal state
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseDTO | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCat, setCCat] = useState<CourseCategory>('Programming & Dev');
  const [cLevel, setCLevel] = useState<SkillLevel>('Beginner');
  const [cTeacherId, setCTeacherId] = useState('');
  const [cDuration, setCDuration] = useState('8 Weeks');
  const [cBucket, setCBucket] = useState<DurationBucket>('1-3 Months');
  const [cLessons, setCLessons] = useState('32 Lessons');
  const [cPrice, setCPrice] = useState('4999');
  const [cImage, setCImage] = useState('/media/course_fullstack-1024w.webp');
  const [cSyllabus, setCSyllabus] = useState(
    'Foundations & Tooling\nCore Architecture\nCapstone Delivery'
  );
  const [cOutcomes, setCOutcomes] = useState(
    'Build production applications\nDeploy real services'
  );
  const [cStatus, setCStatus] = useState<PublishStatus>('published');

  const openCourseModal = (course?: CourseDTO) => {
    if (course) {
      setEditingCourse(course);
      setCTitle(course.title);
      setCSlug(course.slug);
      setCDesc(course.description);
      setCCat(course.category);
      setCLevel(course.level);
      setCTeacherId(course.instructorId ?? '');
      setCDuration(course.durationLabel);
      setCBucket(course.durationBucket);
      setCLessons(course.lessonsLabel);
      setCPrice(String(course.priceInr));
      setCImage(course.imageUrl);
      setCSyllabus(course.syllabus.join('\n'));
      setCOutcomes(course.outcomes.join('\n'));
      setCStatus(course.status);
    } else {
      setEditingCourse(null);
      setCTitle('');
      setCSlug('');
      setCDesc('');
      setCCat('Programming & Dev');
      setCLevel('Beginner');
      setCTeacherId(teachers[0]?.id ?? '');
      setCDuration('8 Weeks');
      setCBucket('1-3 Months');
      setCLessons('32 Lessons');
      setCPrice('4999');
      setCImage('/media/course_fullstack-1024w.webp');
      setCSyllabus('Foundations & Tooling\nCore Architecture\nCapstone Delivery');
      setCOutcomes('Build production applications\nDeploy real services');
      setCStatus('published');
    }
    setCourseModalOpen(true);
  };

  const saveCourse = useMutation({
    mutationFn: () => {
      const assignedTeacher = teachers.find((t) => t.id === cTeacherId);
      const priceNum = Number(cPrice) || 0;
      const body = {
        title: cTitle,
        slug: cSlug || slugify(cTitle),
        description: cDesc,
        category: cCat,
        level: cLevel,
        instructorId: cTeacherId || null,
        instructorName: assignedTeacher?.name ?? 'D2 Faculty Mentor',
        instructorRole: assignedTeacher?.track ?? 'Lead Academy Instructor',
        durationLabel: cDuration,
        durationBucket: cBucket,
        lessonsLabel: cLessons,
        priceInr: priceNum,
        isFree: priceNum === 0,
        imageUrl: cImage,
        syllabus: cSyllabus
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        outcomes: cOutcomes
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        status: cStatus,
      };
      return editingCourse
        ? api.patch(`/courses/${editingCourse.id}`, body)
        : api.post('/courses', body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setCourseModalOpen(false);
      showToast(editingCourse ? 'Course updated.' : 'Course created.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteCourse = useMutation({
    mutationFn: (id: string) => api.delete(`/courses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      showToast('Course deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Batch modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [bCourseId, setBCourseId] = useState('');
  const [bName, setBName] = useState('');
  const [bSchedule, setBSchedule] = useState('Mon/Wed/Fri · 7:00 PM IST');
  const [bTeacherId, setBTeacherId] = useState('');
  const [bStart, setBStart] = useState('2026-06-01');
  const [bCapacity, setBCapacity] = useState('35');

  const createBatch = useMutation({
    mutationFn: () =>
      api.post('/batches', {
        courseId: bCourseId || courses[0]?.id,
        name: bName,
        scheduleLabel: bSchedule,
        teacherId: bTeacherId || null,
        startDate: bStart,
        capacity: Number(bCapacity) || 35,
        status: 'upcoming',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-batches'] });
      setBatchModalOpen(false);
      setBName('');
      showToast('Cohort batch created.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteBatch = useMutation({
    mutationFn: (id: string) => api.delete(`/batches/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-batches'] });
      showToast('Batch deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Program modal
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramDTO | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pBadge, setPBadge] = useState('CAREER TRACK');
  const [pSummary, setPSummary] = useState('');
  const [pDuration, setPDuration] = useState('16 Weeks');
  const [pCat, setPCat] = useState<CourseCategory>('Programming & Dev');
  const [pStatus, setPStatus] = useState<PublishStatus>('published');

  const openProgramModal = (prog?: ProgramDTO) => {
    if (prog) {
      setEditingProgram(prog);
      setPTitle(prog.title);
      setPSlug(prog.slug);
      setPBadge(prog.badge);
      setPSummary(prog.summary);
      setPDuration(prog.duration);
      setPCat(prog.categoryFilter);
      setPStatus(prog.status);
    } else {
      setEditingProgram(null);
      setPTitle('');
      setPSlug('');
      setPBadge('CAREER TRACK');
      setPSummary('');
      setPDuration('16 Weeks');
      setPCat('Programming & Dev');
      setPStatus('published');
    }
    setProgramModalOpen(true);
  };

  const saveProgram = useMutation({
    mutationFn: () => {
      const payload = {
        title: pTitle,
        slug: pSlug || slugify(pTitle),
        badge: pBadge,
        levelTag: 'Guided Cohort',
        summary: pSummary,
        duration: pDuration,
        level: 'Beginner to Job-Ready',
        curriculumSummary: '4 Core Modules & Capstone',
        footerNote: 'Mentor-reviewed portfolio',
        categoryFilter: pCat,
        imageUrl: '/media/program_fullstack-1024w.webp',
        accentTheme: 'emerald' as const,
        wideCard: false,
        milestones: editingProgram?.milestones ?? [
          {
            phase: 'Phase 1',
            title: 'Core Foundations',
            details: 'Weekly mentor-guided labs and code review checkpoints.',
          },
          {
            phase: 'Phase 2',
            title: 'Production Capstone',
            details: 'Deploy an end-to-end capstone evaluated by faculty.',
          },
        ],
        deliverables: editingProgram?.deliverables ?? [
          'Capstone project repository',
          'Mentor evaluation scorecard',
        ],
        status: pStatus,
      };
      return editingProgram
        ? api.patch(`/programs/${editingProgram.id}`, payload)
        : api.post('/programs', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      setProgramModalOpen(false);
      showToast(editingProgram ? 'Program updated.' : 'Program created.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteProgram = useMutation({
    mutationFn: (id: string) => api.delete(`/programs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-programs'] });
      showToast('Program deleted.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  // Mentor modal
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [editingMentor, setEditingMentor] = useState<MentorDTO | null>(null);
  const [mName, setMName] = useState('');
  const [mBadge, setMBadge] = useState('LEAD MENTOR');
  const [mRole, setMRole] = useState('');
  const [mBio, setMBio] = useState('');
  const [mSkills, setMSkills] = useState('TypeScript, React, Node.js');
  const [mExp, setMExp] = useState('8+ Years');
  const [mMentored, setMMentored] = useState('1,200+');
  const [mHours, setMHours] = useState('Tue & Thu · 6–8 PM IST');

  const openMentorModal = (mentor?: MentorDTO) => {
    if (mentor) {
      setEditingMentor(mentor);
      setMName(mentor.name);
      setMBadge(mentor.badge);
      setMRole(mentor.role);
      setMBio(mentor.bio);
      setMSkills(mentor.coreSkills);
      setMExp(mentor.experienceYears);
      setMMentored(mentor.studentsMentored);
      setMHours(mentor.officeHours);
    } else {
      setEditingMentor(null);
      setMName('');
      setMBadge('LEAD MENTOR');
      setMRole('');
      setMBio('');
      setMSkills('TypeScript, React, Node.js');
      setMExp('8+ Years');
      setMMentored('500+');
      setMHours('Sat · 11 AM – 1 PM IST');
    }
    setMentorModalOpen(true);
  };

  const saveMentor = useMutation({
    mutationFn: () => {
      const payload = {
        name: mName,
        badge: mBadge,
        role: mRole,
        bio: mBio,
        coreSkills: mSkills,
        experienceYears: mExp,
        studentsMentored: mMentored,
        officeHours: mHours,
        accentTone: 'emerald' as const,
        featured: true,
      };
      return editingMentor
        ? api.patch(`/mentors/${editingMentor.id}`, payload)
        : api.post('/mentors', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-mentors'] });
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      setMentorModalOpen(false);
      showToast(editingMentor ? 'Mentor updated.' : 'Mentor added.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMentor = useMutation({
    mutationFn: (id: string) => api.delete(`/mentors/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-mentors'] });
      showToast('Mentor removed.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const courseCols: ColumnDef<CourseDTO>[] = [
    {
      key: 'title',
      header: 'Course',
      sortable: true,
      sortValue: (c) => c.title.toLowerCase(),
      render: (c) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{c.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {c.category} · {c.level}
          </p>
        </div>
      ),
    },
    {
      key: 'instructor',
      header: 'Instructor',
      render: (c) => <span className="text-xs font-semibold">{c.instructorName}</span>,
    },
    {
      key: 'price',
      header: 'Price',
      render: (c) => (
        <span className="text-xs font-bold tabular-nums">
          {formatInr(c.priceInr, c.isFree)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <Badge tone={statusTone(c.status)}>{c.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openCourseModal(c)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => deleteCourse.mutate(c.id)}>
            <Trash2 className="w-3.5 h-3.5 text-[var(--danger-text)]" />
          </Button>
        </div>
      ),
    },
  ];

  const batchCols: ColumnDef<BatchDTO>[] = [
    {
      key: 'name',
      header: 'Batch',
      render: (b) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{b.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{b.courseTitle ?? b.courseId}</p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (b) => <span className="text-xs">{b.scheduleLabel}</span>,
    },
    {
      key: 'teacher',
      header: 'Teacher',
      render: (b) => (
        <span className="text-xs font-semibold">{b.teacherName ?? 'Unassigned'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => <Badge tone={statusTone(b.status)}>{b.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (b) => (
        <Button size="sm" variant="ghost" onClick={() => deleteBatch.mutate(b.id)}>
          <Trash2 className="w-3.5 h-3.5 text-red-600" />
        </Button>
      ),
    },
  ];

  const programCols: ColumnDef<ProgramDTO>[] = [
    {
      key: 'title',
      header: 'Program',
      render: (p) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{p.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {p.badge} · {p.duration}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Track',
      render: (p) => <span className="text-xs">{p.categoryFilter}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <Badge tone={statusTone(p.status)}>{p.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openProgramModal(p)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => deleteProgram.mutate(p.id)}>
            <Trash2 className="w-3.5 h-3.5 text-[var(--danger-text)]" />
          </Button>
        </div>
      ),
    },
  ];

  const mentorCols: ColumnDef<MentorDTO>[] = [
    {
      key: 'name',
      header: 'Mentor',
      render: (m) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{m.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{m.role}</p>
        </div>
      ),
    },
    {
      key: 'skills',
      header: 'Skills',
      render: (m) => <span className="text-xs">{m.coreSkills}</span>,
    },
    {
      key: 'hours',
      header: 'Office Hours',
      render: (m) => <span className="text-xs">{m.officeHours}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (m) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openMentorModal(m)}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => deleteMentor.mutate(m.id)}>
            <Trash2 className="w-3.5 h-3.5 text-[var(--danger-text)]" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'courses', label: 'Courses', count: courses.length },
            { id: 'batches', label: 'Batches', count: batchesData?.meta.total },
            { id: 'programs', label: 'Programs', count: programsData?.meta.total },
            { id: 'mentors', label: 'Mentors', count: mentorsData?.meta.total },
          ]}
          value={subTab}
          onChange={setSubTab}
        />

        {subTab === 'courses' && (
          <Button size="sm" variant="accent" onClick={() => openCourseModal()}>
            <Plus className="w-4 h-4" />
            <span>New Course</span>
          </Button>
        )}
        {subTab === 'batches' && (
          <Button
            size="sm"
            variant="accent"
            onClick={() => {
              setBCourseId(courses[0]?.id ?? '');
              setBTeacherId(teachers[0]?.id ?? '');
              setBatchModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            <span>New Batch</span>
          </Button>
        )}
        {subTab === 'programs' && (
          <Button size="sm" variant="accent" onClick={() => openProgramModal()}>
            <Plus className="w-4 h-4" />
            <span>New Program</span>
          </Button>
        )}
        {subTab === 'mentors' && (
          <Button size="sm" variant="accent" onClick={() => openMentorModal()}>
            <Plus className="w-4 h-4" />
            <span>Add Mentor</span>
          </Button>
        )}
      </div>

      {subTab === 'courses' && (
        <Table
          data={courses}
          columns={courseCols}
          rowKey={(c) => c.id}
          emptyState={
            <EmptyState title="No courses yet" description="Create your first course." />
          }
        />
      )}
      {subTab === 'batches' && (
        <Table
          data={batchesData?.data ?? []}
          columns={batchCols}
          rowKey={(b) => b.id}
          emptyState={
            <EmptyState title="No batches yet" description="Create a cohort batch." />
          }
        />
      )}
      {subTab === 'programs' && (
        <Table
          data={programsData?.data ?? []}
          columns={programCols}
          rowKey={(p) => p.id}
          emptyState={
            <EmptyState title="No programs yet" description="Create a career program." />
          }
        />
      )}
      {subTab === 'mentors' && (
        <Table
          data={mentorsData?.data ?? []}
          columns={mentorCols}
          rowKey={(m) => m.id}
          emptyState={
            <EmptyState title="No mentors yet" description="Add faculty mentor profiles." />
          }
        />
      )}

      {/* Course Modal */}
      <Dialog
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Create Course'}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Course Title" htmlFor="cm-title" required>
              <Input
                id="cm-title"
                value={cTitle}
                onChange={(e) => {
                  setCTitle(e.target.value);
                  if (!editingCourse) setCSlug(slugify(e.target.value));
                }}
              />
            </FormField>
            <FormField label="URL Slug" htmlFor="cm-slug" required>
              <Input
                id="cm-slug"
                value={cSlug}
                onChange={(e) => setCSlug(slugify(e.target.value))}
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="cm-desc" required>
            <Textarea
              id="cm-desc"
              rows={3}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Category" htmlFor="cm-cat">
              <Select
                id="cm-cat"
                value={cCat}
                onChange={(e) => setCCat(e.target.value as CourseCategory)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Level" htmlFor="cm-level">
              <Select
                id="cm-level"
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value as SkillLevel)}
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Status" htmlFor="cm-status">
              <Select
                id="cm-status"
                value={cStatus}
                onChange={(e) => setCStatus(e.target.value as PublishStatus)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Assigned Teacher" htmlFor="cm-teacher">
              <Select
                id="cm-teacher"
                value={cTeacherId}
                onChange={(e) => setCTeacherId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Duration Label" htmlFor="cm-dur">
              <Input
                id="cm-dur"
                value={cDuration}
                onChange={(e) => setCDuration(e.target.value)}
              />
            </FormField>
            <FormField label="Duration Bucket" htmlFor="cm-bucket">
              <Select
                id="cm-bucket"
                value={cBucket}
                onChange={(e) => setCBucket(e.target.value as DurationBucket)}
              >
                {DURATION_BUCKETS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Lessons Label" htmlFor="cm-lessons">
              <Input
                id="cm-lessons"
                value={cLessons}
                onChange={(e) => setCLessons(e.target.value)}
              />
            </FormField>
            <FormField label="Fee (INR)" htmlFor="cm-price">
              <Input
                id="cm-price"
                type="number"
                value={cPrice}
                onChange={(e) => setCPrice(e.target.value)}
              />
            </FormField>
            <FormField label="Thumbnail Path" htmlFor="cm-img">
              <Input id="cm-img" value={cImage} onChange={(e) => setCImage(e.target.value)} />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Syllabus Topics (one per line)" htmlFor="cm-syl">
              <Textarea
                id="cm-syl"
                rows={3}
                value={cSyllabus}
                onChange={(e) => setCSyllabus(e.target.value)}
              />
            </FormField>
            <FormField label="Learning Outcomes (one per line)" htmlFor="cm-out">
              <Textarea
                id="cm-out"
                rows={3}
                value={cOutcomes}
                onChange={(e) => setCOutcomes(e.target.value)}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              loading={saveCourse.isPending}
              disabled={cTitle.trim().length < 3 || cDesc.trim().length < 10}
              onClick={() => saveCourse.mutate()}
            >
              {editingCourse ? 'Update Course' : 'Create Course'}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Batch Modal */}
      <Dialog
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="Create Cohort Batch"
      >
        <div className="space-y-4">
          <FormField label="Course" htmlFor="bm-course" required>
            <Select
              id="bm-course"
              value={bCourseId}
              onChange={(e) => setBCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Batch Name" htmlFor="bm-name" required>
            <Input
              id="bm-name"
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder="e.g., Summer 2026 Evening Cohort"
            />
          </FormField>
          <FormField label="Schedule Label" htmlFor="bm-sched" required>
            <Input
              id="bm-sched"
              value={bSchedule}
              onChange={(e) => setBSchedule(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Teacher" htmlFor="bm-teacher">
              <Select
                id="bm-teacher"
                value={bTeacherId}
                onChange={(e) => setBTeacherId(e.target.value)}
              >
                <option value="">Course Default</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Start Date" htmlFor="bm-start">
              <Input
                id="bm-start"
                type="date"
                value={bStart}
                onChange={(e) => setBStart(e.target.value)}
              />
            </FormField>
            <FormField label="Capacity" htmlFor="bm-cap">
              <Input
                id="bm-cap"
                type="number"
                value={bCapacity}
                onChange={(e) => setBCapacity(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={createBatch.isPending}
              disabled={bName.trim().length < 2}
              onClick={() => createBatch.mutate()}
            >
              Create Batch
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Program Modal */}
      <Dialog
        open={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        title={editingProgram ? 'Edit Program' : 'Create Program'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Program Title" htmlFor="pm-title" required>
              <Input
                id="pm-title"
                value={pTitle}
                onChange={(e) => {
                  setPTitle(e.target.value);
                  if (!editingProgram) setPSlug(slugify(e.target.value));
                }}
              />
            </FormField>
            <FormField label="Slug" htmlFor="pm-slug" required>
              <Input
                id="pm-slug"
                value={pSlug}
                onChange={(e) => setPSlug(slugify(e.target.value))}
              />
            </FormField>
          </div>
          <FormField label="Summary" htmlFor="pm-sum" required>
            <Textarea
              id="pm-sum"
              rows={3}
              value={pSummary}
              onChange={(e) => setPSummary(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Badge" htmlFor="pm-badge">
              <Input
                id="pm-badge"
                value={pBadge}
                onChange={(e) => setPBadge(e.target.value)}
              />
            </FormField>
            <FormField label="Duration" htmlFor="pm-dur">
              <Input
                id="pm-dur"
                value={pDuration}
                onChange={(e) => setPDuration(e.target.value)}
              />
            </FormField>
            <FormField label="Status" htmlFor="pm-status">
              <Select
                id="pm-status"
                value={pStatus}
                onChange={(e) => setPStatus(e.target.value as PublishStatus)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Category Filter" htmlFor="pm-cat">
            <Select
              id="pm-cat"
              value={pCat}
              onChange={(e) => setPCat(e.target.value as CourseCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProgramModalOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={saveProgram.isPending}
              disabled={pTitle.trim().length < 3 || pSummary.trim().length < 10}
              onClick={() => saveProgram.mutate()}
            >
              Save Program
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Mentor Modal */}
      <Dialog
        open={mentorModalOpen}
        onClose={() => setMentorModalOpen(false)}
        title={editingMentor ? 'Edit Mentor' : 'Add Mentor'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Name" htmlFor="mm-name" required>
              <Input id="mm-name" value={mName} onChange={(e) => setMName(e.target.value)} />
            </FormField>
            <FormField label="Badge" htmlFor="mm-badge" required>
              <Input
                id="mm-badge"
                value={mBadge}
                onChange={(e) => setMBadge(e.target.value)}
              />
            </FormField>
          </div>
          <FormField label="Role / Title" htmlFor="mm-role" required>
            <Input id="mm-role" value={mRole} onChange={(e) => setMRole(e.target.value)} />
          </FormField>
          <FormField label="Bio" htmlFor="mm-bio" required>
            <Textarea
              id="mm-bio"
              rows={3}
              value={mBio}
              onChange={(e) => setMBio(e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Core Skills" htmlFor="mm-skills">
              <Input
                id="mm-skills"
                value={mSkills}
                onChange={(e) => setMSkills(e.target.value)}
              />
            </FormField>
            <FormField label="Office Hours" htmlFor="mm-hours">
              <Input
                id="mm-hours"
                value={mHours}
                onChange={(e) => setMHours(e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Experience" htmlFor="mm-exp">
              <Input id="mm-exp" value={mExp} onChange={(e) => setMExp(e.target.value)} />
            </FormField>
            <FormField label="Students Mentored" htmlFor="mm-st">
              <Input
                id="mm-st"
                value={mMentored}
                onChange={(e) => setMMentored(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMentorModalOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={saveMentor.isPending}
              disabled={mName.trim().length < 2 || mBio.trim().length < 10}
              onClick={() => saveMentor.mutate()}
            >
              Save Mentor
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
