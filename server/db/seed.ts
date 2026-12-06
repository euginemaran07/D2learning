import argon2 from 'argon2';
import type Database from 'better-sqlite3';
import { env, type AppEnv } from '../config/env';
import { createContainer } from '../container';
import { DEFAULT_SITE_SETTINGS } from '../repositories/sqlite/engagementRepo';
import { createDbConnection } from './connection';
import { runMigrations } from './migrate';
import {
  SEED_COURSES,
  SEED_FAQS,
  SEED_MENTORS,
  SEED_PROGRAMS,
  SEED_RESOURCES,
} from './seedData';

function buildMinimalPdfBuffer(lines: string[]): Buffer {
  const escaped = lines.map((line) =>
    line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  );
  const textOps = escaped
    .map((line, i) => `1 0 0 1 54 ${740 - i * 24} Tm (${line}) Tj`)
    .join('\n');
  const stream = `BT\n/F1 13 Tf\n${textOps}\nET\n`;
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'D2'
  );
}

export async function seedDatabase(
  db: Database.Database,
  appEnv: AppEnv = env
): Promise<void> {
  const container = createContainer(db, appEnv);
  const { repos } = container;

  // 1. Ensure primary Admin from env vars exists
  const existingAdmin = repos.users.findByEmail(appEnv.ADMIN_EMAIL);
  if (!existingAdmin) {
    const adminHash = await argon2.hash(appEnv.ADMIN_PASSWORD, {
      type: argon2.argon2id,
    });
    repos.users.create({
      id: 'user-admin-root',
      name: appEnv.ADMIN_NAME,
      email: appEnv.ADMIN_EMAIL,
      passwordHash: adminHash,
      role: 'admin',
      phone: '+91 98765 43210',
      track: 'Academy Operations',
      bio: 'Root Academy Platform Administrator',
      avatarInitials: getInitials(appEnv.ADMIN_NAME),
      emailVerified: true,
    });
  }

  // 1b. Ensure configured Mentor and Student accounts exist (when passwords are provided by env or dev/test defaults)
  const configuredUsers = [
    appEnv.MENTOR_PASSWORD
      ? {
          id: 'user-teacher-arun',
          name: appEnv.MENTOR_NAME,
          email: appEnv.MENTOR_EMAIL,
          password: appEnv.MENTOR_PASSWORD,
          role: 'teacher' as const,
          phone: '+91 98111 22334',
          track: 'Full-Stack Software Engineering',
          bio: 'Ex-Staff Engineer mentoring full-stack architecture and cloud deployments.',
        }
      : null,
    appEnv.STUDENT_PASSWORD
      ? {
          id: 'user-student-rohan',
          name: appEnv.STUDENT_NAME,
          email: appEnv.STUDENT_EMAIL,
          password: appEnv.STUDENT_PASSWORD,
          role: 'student' as const,
          phone: '+91 98333 44556',
          track: 'Full-Stack Software Engineering',
          bio: 'Final-year CS undergraduate preparing for full-stack product engineering roles.',
        }
      : null,
    appEnv.PARENT_PASSWORD
      ? {
          id: 'user-parent-priya',
          name: appEnv.PARENT_NAME,
          email: appEnv.PARENT_EMAIL,
          password: appEnv.PARENT_PASSWORD,
          role: 'parent' as const,
          phone: '+91 98333 44550',
          track: 'Guardian Account',
          bio: 'Registered parent tracking student attendance, milestones, and receipts.',
        }
      : null,
  ].filter((u): u is NonNullable<typeof u> => Boolean(u));

  for (const u of configuredUsers) {
    if (!repos.users.findByEmail(u.email)) {
      const hash = await argon2.hash(u.password, { type: argon2.argon2id });
      repos.users.create({
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash: hash,
        role: u.role,
        phone: u.phone,
        track: u.track,
        bio: u.bio,
        avatarInitials: getInitials(u.name),
        emailVerified: true,
      });
    }
  }

  const seedDemoActivity =
    appEnv.NODE_ENV === 'development' ||
    appEnv.NODE_ENV === 'test' ||
    process.env.VERCEL === '1';

  // 2. Additional Demo Teachers & Students in development / test / Vercel ephemeral demo
  if (seedDemoActivity) {
    const teacherDemoPassword =
      appEnv.MENTOR_PASSWORD ?? (appEnv.NODE_ENV === 'production' ? undefined : 'Mentor@2026');
    const studentDemoPassword =
      appEnv.STUDENT_PASSWORD ??
      (appEnv.NODE_ENV === 'production' ? undefined : 'Student@2026');
    const demoUsers = [
      teacherDemoPassword
        ? {
            id: 'user-teacher-sharma',
            name: 'Dr. R. Sharma',
            email: 'sharma.teacher@d2learning.in',
            password: teacherDemoPassword,
            role: 'teacher' as const,
            phone: '+91 98222 33445',
            track: 'Applied AI & Data Intelligence',
            bio: 'AI Research Scientist teaching PyTorch, Transformers, and Analytical SQL.',
          }
        : null,
      studentDemoPassword
        ? {
            id: 'user-student-ananya',
            name: 'Ananya Verma',
            email: 'ananya.student@d2learning.in',
            password: studentDemoPassword,
            role: 'student' as const,
            phone: '+91 98444 55667',
            track: 'Applied AI & Data Intelligence',
            bio: 'Data analyst transitioning into applied deep learning and MLOps.',
          }
        : null,
    ].filter((u): u is NonNullable<typeof u> => Boolean(u));

    for (const u of demoUsers) {
      if (!repos.users.findByEmail(u.email)) {
        const hash = await argon2.hash(u.password, { type: argon2.argon2id });
        repos.users.create({
          id: u.id,
          name: u.name,
          email: u.email,
          passwordHash: hash,
          role: u.role,
          phone: u.phone,
          track: u.track,
          bio: u.bio,
          avatarInitials: getInitials(u.name),
          emailVerified: true,
        });
      }
    }
  }

  // 3. Seed site settings & FAQs (idempotent)
  const settingsRow = db.prepare("SELECT key FROM site_settings WHERE key = 'site'").get();
  if (!settingsRow) {
    repos.settings.updateSiteSettings(DEFAULT_SITE_SETTINGS);
  }

  if (repos.faqs.list(true).length === 0) {
    for (const faq of SEED_FAQS) {
      repos.faqs.create(faq);
    }
  }

  // 4. Seed public catalog (courses, programs, mentors, resources) & hero slides
  for (const [idx, course] of SEED_COURSES.entries()) {
    if (!repos.courses.findById(course.id)) {
      const validInstructor =
        course.instructorId && repos.users.findById(course.instructorId)
          ? course.instructorId
          : null;
      const isPro =
        idx >= Math.ceil(SEED_COURSES.length / 2) ||
        course.level === 'Advanced' ||
        course.category === 'Skill & Career Dev';
      repos.courses.create({
        ...course,
        instructorId: validInstructor,
        levelCode: `LEVEL_${(idx % 3) + 1}`,
        audience: isPro ? 'professionals' : 'students',
        targetAudience: isPro ? 'Working Engineers & Graduates' : 'College & School Learners',
        weeklySchedule: isPro ? 'Tue & Thu · 7:30 PM IST' : 'Sat & Sun · 10:00 AM IST',
        formatLabel: '1-on-1 & Small Live Cohorts',
        priceUnit: course.isFree ? '' : '/ course',
        modulesCount: 42,
      });
    }
  }

  if (repos.heroSlides.list(true).length === 0) {
    repos.heroSlides.create({
      id: 'slide-1',
      pill: 'D2 LEARNING ROOT ACADEMY',
      title: 'Build Real Engineering Foundations with Live Mentors',
      subtitle:
        'Structured conceptual roots, live 1-on-1 & cohort sessions, guided projects, and secure study notes for students and working engineers.',
      imageUrl: '/media/hero_academy_workspace-1024w.webp',
      primaryLabel: 'Find a Course',
      primaryLink: '/courses/students',
      secondaryLabel: 'Portal Login',
      secondaryLink: '/login',
      sortOrder: 0,
      isActive: true,
    });
    repos.heroSlides.create({
      id: 'slide-2',
      pill: 'D2 LEARNING · APPLIED AI & CLOUD',
      title: 'Master Full-Stack Systems, AI & Production Architecture',
      subtitle:
        'Hands-on repositories, architecture critiques, weekly progress milestones, and direct feedback from senior practitioners.',
      imageUrl: '/media/course_fullstack_ai-1024w.webp',
      primaryLabel: 'Courses for Professionals',
      primaryLink: '/courses/professionals',
      secondaryLabel: 'Study Notes',
      secondaryLink: '/notes',
      sortOrder: 1,
      isActive: true,
    });
    repos.heroSlides.create({
      id: 'slide-3',
      pill: 'D2 LEARNING · EMBEDDED & STEM',
      title: 'Guided Growth with Real-Time Parent & Mentor Visibility',
      subtitle:
        'Track attendance, upcoming Zoom/Meet classrooms, weekly curriculum topics, and official fee receipts in one unified workspace.',
      imageUrl: '/media/campus_mentorship_hub-1024w.webp',
      primaryLabel: 'Explore Curriculum',
      primaryLink: '/courses/students',
      secondaryLabel: 'Parent & Student Portal',
      secondaryLink: '/login',
      sortOrder: 2,
      isActive: true,
    });
  }

  for (const program of SEED_PROGRAMS) {
    if (!repos.programs.findById(program.id)) {
      repos.programs.create(program);
    }
  }

  for (const mentor of SEED_MENTORS) {
    if (!repos.mentors.findById(mentor.id)) {
      const validUser =
        mentor.userId && repos.users.findById(mentor.userId) ? mentor.userId : null;
      repos.mentors.create({ ...mentor, userId: validUser });
    }
  }

  for (const resource of SEED_RESOURCES) {
    if (!repos.resources.findById(resource.id)) {
      const existing = db.prepare('SELECT id FROM resources WHERE id = ?').get(resource.id);
      if (!existing) {
        db.prepare(
          `INSERT INTO resources (
            id, slug, title, summary, domain, category, format, format_label,
            visibility, course_id, file_id, preview_sections_json, code_snippet,
            rating, downloads_count, accent_color
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          resource.id,
          resource.slug,
          resource.title,
          resource.summary,
          resource.domain,
          resource.category,
          resource.format,
          resource.formatLabel,
          resource.visibility,
          resource.courseId,
          resource.fileId,
          JSON.stringify(resource.previewSections),
          resource.codeSnippet,
          resource.rating,
          resource.downloadsCount,
          resource.accentColor
        );
      }
    }
  }

  // 5. Seed demo academic activity (batches, sessions, enrollments, assignments, etc.)
  if (
    seedDemoActivity &&
    repos.users.findById('user-teacher-arun') &&
    repos.users.findById('user-student-rohan') &&
    repos.users.findById('user-teacher-sharma') &&
    repos.users.findById('user-student-ananya') &&
    repos.users.findById('user-parent-priya')
  ) {
    if (!repos.batches.findById('batch-fs-weekend-1')) {
      repos.batches.create({
        id: 'batch-fs-weekend-1',
        courseId: 'fullstack-web-mastery',
        name: 'Weekend Live Cohort · Dec 2026',
        scheduleLabel: 'Sat & Sun · 10:00 AM – 12:30 PM IST',
        teacherId: 'user-teacher-arun',
        startDate: '2026-12-06',
        endDate: '2027-02-28',
        capacity: 35,
        status: 'active',
      });
    }

    if (!repos.batches.findById('batch-ai-evening-1')) {
      repos.batches.create({
        id: 'batch-ai-evening-1',
        courseId: 'applied-ai-bootcamp',
        name: 'Weekday Evening Cohort · Dec 2026',
        scheduleLabel: 'Tue & Thu · 7:30 PM – 9:30 PM IST',
        teacherId: 'user-teacher-sharma',
        startDate: '2026-12-08',
        endDate: '2027-03-25',
        capacity: 30,
        status: 'active',
      });
    }

    if (!repos.sessions.findById('session-fs-1')) {
      repos.sessions.create({
        id: 'session-fs-1',
        batchId: 'batch-fs-weekend-1',
        courseId: 'fullstack-web-mastery',
        title: 'TypeScript Strictness & React Component Boundaries',
        sessionDate: '2026-12-06T10:00:00+05:30',
        durationMinutes: 120,
        meetingUrl: 'https://meet.d2learning.in/fs-cohort-1',
        notes: 'Review tsconfig strict checks and form schema sharing.',
      });
      repos.sessions.create({
        id: 'session-fs-2',
        batchId: 'batch-fs-weekend-1',
        courseId: 'fullstack-web-mastery',
        title: 'REST API Design, Validation & Repository Pattern',
        sessionDate: '2026-12-13T10:00:00+05:30',
        durationMinutes: 120,
        meetingUrl: 'https://meet.d2learning.in/fs-cohort-1',
        notes: 'Bring your SQLite schema draft for live review.',
      });
    }

    if (!repos.sessions.findById('session-ai-1')) {
      repos.sessions.create({
        id: 'session-ai-1',
        batchId: 'batch-ai-evening-1',
        courseId: 'applied-ai-bootcamp',
        title: 'Matrix Calculus & PyTorch Autograd Internals',
        sessionDate: '2026-12-08T19:30:00+05:30',
        durationMinutes: 120,
        meetingUrl: 'https://meet.d2learning.in/ai-cohort-1',
        notes: 'Notebook setup and tensor broadcasting lab.',
      });
    }

    if (
      !repos.enrollments.findByUserAndCourse('user-student-rohan', 'fullstack-web-mastery')
    ) {
      repos.enrollments.create({
        id: 'enr-rohan-fs',
        userId: 'user-student-rohan',
        courseId: 'fullstack-web-mastery',
        batchId: 'batch-fs-weekend-1',
        applicantName: 'Rohan Mehta',
        applicantEmail: 'rohan.student@d2learning.in',
        status: 'approved',
        paymentStatus: 'paid',
      });
      repos.enrollments.update('enr-rohan-fs', { progressPercent: 45 });
    }

    if (!repos.enrollments.findByUserAndCourse('user-student-ananya', 'applied-ai-bootcamp')) {
      repos.enrollments.create({
        id: 'enr-ananya-ai',
        userId: 'user-student-ananya',
        courseId: 'applied-ai-bootcamp',
        batchId: 'batch-ai-evening-1',
        applicantName: 'Ananya Verma',
        applicantEmail: 'ananya.student@d2learning.in',
        status: 'approved',
        paymentStatus: 'paid',
      });
      repos.enrollments.update('enr-ananya-ai', { progressPercent: 30 });
    }

    if (!repos.enrollments.findByUserAndCourse('user-student-ananya', 'core-stem-math')) {
      repos.enrollments.create({
        id: 'enr-ananya-stem',
        userId: 'user-student-ananya',
        courseId: 'core-stem-math',
        batchId: null,
        applicantName: 'Ananya Verma',
        applicantEmail: 'ananya.student@d2learning.in',
        status: 'pending',
        paymentStatus: 'waived',
      });
    }

    if (repos.attendance.listBySession('session-fs-1').length === 0) {
      repos.attendance.upsertMany(
        'session-fs-1',
        [{ id: 'att-rohan-1', studentId: 'user-student-rohan', status: 'present' }],
        'user-teacher-arun'
      );
    }

    if (!repos.assignments.findById('assign-fs-1')) {
      repos.assignments.create({
        id: 'assign-fs-1',
        courseId: 'fullstack-web-mastery',
        batchId: 'batch-fs-weekend-1',
        teacherId: 'user-teacher-arun',
        title: 'Build a Type-Safe REST Controller & Zod Validator',
        description:
          'Implement an Express router with Zod input validation, pagination meta, and proper HTTP error status codes.',
        dueDate: '2026-12-20',
        maxPoints: 100,
      });
    }

    if (!repos.assignments.findById('assign-ai-1')) {
      repos.assignments.create({
        id: 'assign-ai-1',
        courseId: 'applied-ai-bootcamp',
        batchId: 'batch-ai-evening-1',
        teacherId: 'user-teacher-sharma',
        title: 'Implement Scaled Dot-Product Attention in PyTorch',
        description:
          'Write batched multi-head attention from scratch and verify gradient flow across sequence lengths.',
        dueDate: '2026-12-22',
        maxPoints: 100,
      });
    }

    if (!repos.submissions.findByAssignmentAndStudent('assign-fs-1', 'user-student-rohan')) {
      repos.submissions.upsertSubmission({
        id: 'sub-rohan-fs-1',
        assignmentId: 'assign-fs-1',
        studentId: 'user-student-rohan',
        contentText:
          'Completed the Zod-validated Express router with shared TypeScript DTOs and repository interfaces: https://github.com/rohan/d2-rest-lab',
        fileId: null,
      });
    }

    if (repos.counseling.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.counseling.create({
        id: 'cns-demo-1',
        studentId: 'user-student-rohan',
        fullName: 'Rohan Mehta',
        phone: '+91 98333 44556',
        email: 'rohan.student@d2learning.in',
        track: 'Full-Stack Software Engineering',
        topic: 'System design capstone preparation & backend portfolio review',
        preferredSlot: 'Tomorrow · 5:00 PM IST',
      });
      repos.counseling.update('cns-demo-1', {
        counselorId: 'user-teacher-arun',
        status: 'scheduled',
        notes: 'Assigned to Arun Kumar for capstone architecture walkthrough.',
      });
    }

    if (repos.contacts.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.contacts.create({
        id: 'msg-demo-1',
        fullName: 'Karthik Rao',
        email: 'karthik.rao@example.com',
        phone: '+91 99001 12233',
        subject: 'corporate',
        message:
          'Looking to onboard 12 junior embedded engineers onto your ESP32 & FreeRTOS cohort next quarter.',
        whatsappConsent: true,
      });
    }

    if (repos.announcements.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.announcements.create({
        id: 'ann-demo-1',
        authorId: 'user-admin-root',
        title: 'December 2026 Live Cohorts Kickoff Schedule',
        body: 'Welcome to the December 2026 term! Please verify your batch timings in your Student Portal and book a 1-on-1 counseling slot if you need track guidance.',
        targetRole: 'all',
        courseId: null,
      });
    }

    if (
      repos.notifications.listForUser('user-student-rohan', { page: 1, limit: 1 }).meta
        .total === 0
    ) {
      repos.notifications.create({
        id: 'notif-rohan-1',
        userId: 'user-student-rohan',
        title: 'Enrollment Approved',
        body: 'Your seat in Full-Stack Web Engineering Mastery (Weekend Live Cohort) is confirmed.',
        link: '/student/dashboard',
      });
    }

    // 6. Seed student profiles, parent-student links, registrations, timings, invoices & sample PDF docs
    if (!repos.studentProfiles.findByUserId('user-student-rohan')) {
      repos.studentProfiles.upsert({
        userId: 'user-student-rohan',
        rollNo: 'D2L-2026-001',
        levelLabel: 'Level 2',
        courseId: 'fullstack-web-mastery',
        teacherId: 'user-teacher-arun',
        currentModule: 'Type-Safe REST Controllers & SQLite Repositories',
        completedModules: 13,
        totalModules: 42,
        focusTopics: 'Express Middleware, Zod Input Validation, SQLite Parameterized Queries',
        practiceTasks: 'Implement pagination meta & verify RBAC test suite in Vitest',
        homeSupportTip:
          'Ask your student to walk through how they structured API error handling this week.',
      });
    }

    if (!repos.studentProfiles.findByUserId('user-student-ananya')) {
      repos.studentProfiles.upsert({
        userId: 'user-student-ananya',
        rollNo: 'D2L-2026-002',
        levelLabel: 'Level 1',
        courseId: 'applied-ai-bootcamp',
        teacherId: 'user-teacher-sharma',
        currentModule: 'Linear Algebra & PyTorch Autograd Basics',
        completedModules: 9,
        totalModules: 42,
        focusTopics: 'Matrix Broadcasting, Gradient Flow, Tensor Shapes',
        practiceTasks: 'Complete Notebook Lab 03 and submit benchmark timings',
        homeSupportTip:
          'Encourage 30 minutes of daily tensor debugging practice before evening session.',
      });
    }

    if (repos.parentStudents.listByParent('user-parent-priya').length === 0) {
      repos.parentStudents.link({
        id: 'link-priya-rohan',
        parentId: 'user-parent-priya',
        studentId: 'user-student-rohan',
        relationship: 'Mother',
      });
      repos.parentStudents.link({
        id: 'link-priya-ananya',
        parentId: 'user-parent-priya',
        studentId: 'user-student-ananya',
        relationship: 'Guardian',
      });
    }

    if (repos.registrations.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.registrations.create({
        id: 'reg-demo-1',
        parentName: 'Suresh Menon',
        studentName: 'Aarav Menon',
        email: 'suresh.menon@example.com',
        phone: '+91 98450 11223',
        programLevel: 'LEVEL_1',
        courseId: 'fullstack-web-mastery',
        batchPreference: 'Weekend Morning (Sat & Sun)',
        status: 'pending',
        notes: 'Requested trial evaluation before onboarding.',
      });
      repos.registrations.create({
        id: 'reg-demo-2',
        parentName: 'Deepa Nair',
        studentName: 'Diya Nair',
        email: 'deepa.nair@example.com',
        phone: '+91 98450 33445',
        programLevel: 'LEVEL_2',
        courseId: 'applied-ai-bootcamp',
        batchPreference: 'Weekday Evening (Tue & Thu)',
        status: 'approved',
        notes: 'Ready for batch allocation.',
      });
    }

    if (repos.classTimings.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.classTimings.create({
        id: 'timing-1',
        dayOfWeek: 'Sat & Sun',
        startTime: '10:00 AM',
        endTime: '12:30 PM',
        courseId: 'fullstack-web-mastery',
        teacherId: 'user-teacher-arun',
        capacity: 35,
        isActive: true,
      });
      repos.classTimings.create({
        id: 'timing-2',
        dayOfWeek: 'Tue & Thu',
        startTime: '07:30 PM',
        endTime: '09:30 PM',
        courseId: 'applied-ai-bootcamp',
        teacherId: 'user-teacher-sharma',
        capacity: 30,
        isActive: true,
      });
    }

    if (repos.invoices.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.invoices.create({
        id: 'inv-demo-1',
        receiptNo: 'D2R-2026-1001',
        studentId: 'user-student-rohan',
        courseId: 'fullstack-web-mastery',
        amountInr: 18500,
        status: 'paid',
        description: 'Full-Stack Web Engineering Mastery · Term 1 Tuition',
        dueDate: '2026-12-01',
        paidAt: new Date(Date.now() - 10 * 86_400_000).toISOString(),
      });
      repos.invoices.create({
        id: 'inv-demo-2',
        receiptNo: 'D2R-2026-1002',
        studentId: 'user-student-ananya',
        courseId: 'applied-ai-bootcamp',
        amountInr: 22000,
        status: 'pending',
        description: 'Applied AI & Data Intelligence · Term 1 Tuition',
        dueDate: '2026-12-15',
        paidAt: null,
      });
    }

    if (repos.counseling.list({ page: 1, limit: 10 }).meta.total < 3) {
      repos.counseling.create({
        id: 'cns-demo-2',
        studentId: null,
        fullName: 'Meenakshi Iyer',
        phone: '+91 98100 55443',
        email: 'meenakshi@example.com',
        track: 'Core STEM Foundations',
        topic: 'Weekend batch enquiry',
        preferredSlot: 'Tomorrow · 11:00 AM IST',
        studentName: 'Kavya Iyer',
        levelCode: 'LEVEL_1',
        source: 'demo',
      });
      repos.counseling.create({
        id: 'cns-demo-3',
        studentId: null,
        fullName: 'Siddharth Joshi',
        phone: '+91 98200 77889',
        email: 'siddharth.j@example.com',
        track: 'Embedded Systems & IoT',
        topic: 'Admission call for January batch',
        preferredSlot: 'Saturday · 10:30 AM IST',
        studentName: 'Siddharth Joshi',
        levelCode: 'LEVEL_2',
        source: 'admission',
      });
    }

    if (repos.documents.list({ page: 1, limit: 1 }).meta.total === 0) {
      const worksheetBuf = buildMinimalPdfBuffer([
        'D2 Learning Root Academy - Engineering Worksheet',
        'Topic: Type-Safe REST Controllers & Zod Validation',
        '1. Define shared request/response DTO contracts.',
        '2. Validate query, body, and route params cleanly.',
        '3. Enforce role & object ownership on every route.',
      ]);
      const publicGuideBuf = buildMinimalPdfBuffer([
        'D2 Learning Root Academy - Public Study Notes',
        'Guide: Clean Layered Architecture in TypeScript',
        'Layer 1: Express Routes & Middleware Guards',
        'Layer 2: Domain Services & Validation',
        'Layer 3: Swappable Storage Repositories',
      ]);

      const wsStored = await container.services.storage.saveFile({
        originalName: 'module-13-rest-controllers-worksheet.pdf',
        mimeType: 'application/pdf',
        buffer: worksheetBuf,
      });
      const wsFile = repos.files.create({
        id: 'file-ws-1',
        originalName: 'module-13-rest-controllers-worksheet.pdf',
        storedName: wsStored.storedName,
        mimeType: 'application/pdf',
        sizeBytes: wsStored.sizeBytes,
        visibility: 'enrolled',
        courseId: 'fullstack-web-mastery',
        uploadedBy: 'user-teacher-arun',
      });
      const wsDoc = repos.documents.create({
        id: 'doc-ws-1',
        title: 'Module 13: REST Controller & Zod Practice Worksheet',
        description: 'Weekly worksheet distributed by Mentor Arun Kumar (Web View Only).',
        docType: 'WORKSHEET',
        visibility: 'selected',
        webViewOnly: true,
        courseId: 'fullstack-web-mastery',
        fileId: wsFile.id,
        uploadedBy: 'user-teacher-arun',
      });
      repos.documents.sendToStudents(wsDoc.id, ['user-student-rohan'], 'user-teacher-arun');

      const pubStored = await container.services.storage.saveFile({
        originalName: 'd2-clean-architecture-notes.pdf',
        mimeType: 'application/pdf',
        buffer: publicGuideBuf,
      });
      const pubFile = repos.files.create({
        id: 'file-pub-1',
        originalName: 'd2-clean-architecture-notes.pdf',
        storedName: pubStored.storedName,
        mimeType: 'application/pdf',
        sizeBytes: pubStored.sizeBytes,
        visibility: 'public',
        courseId: null,
        uploadedBy: 'user-admin-root',
      });
      repos.documents.create({
        id: 'doc-pub-1',
        title: 'Clean TypeScript & Repository Architecture Study Notes',
        description:
          'Open access architecture reference guide for students and professionals.',
        docType: 'NOTE',
        visibility: 'public',
        webViewOnly: true,
        courseId: null,
        fileId: pubFile.id,
        uploadedBy: 'user-admin-root',
      });
    }
  }
}

const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('seed');

if (isDirectRun) {
  (async () => {
    const db = createDbConnection(env.DB_PATH);
    try {
      runMigrations(db);
      await seedDatabase(db, env);
      console.log(`Database seeded successfully (${env.NODE_ENV} mode) at ${env.DB_PATH}`);
    } finally {
      db.close();
    }
  })().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
