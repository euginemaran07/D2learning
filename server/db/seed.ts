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

  // 2. Additional Demo Teachers & Students ONLY in development / test
  if (appEnv.NODE_ENV === 'development' || appEnv.NODE_ENV === 'test') {
    const demoUsers = [
      {
        id: 'user-teacher-sharma',
        name: 'Dr. R. Sharma',
        email: 'sharma.teacher@d2learning.in',
        password: appEnv.MENTOR_PASSWORD ?? 'Mentor@2026',
        role: 'teacher' as const,
        phone: '+91 98222 33445',
        track: 'Applied AI & Data Intelligence',
        bio: 'AI Research Scientist teaching PyTorch, Transformers, and Analytical SQL.',
      },
      {
        id: 'user-student-ananya',
        name: 'Ananya Verma',
        email: 'ananya.student@d2learning.in',
        password: appEnv.STUDENT_PASSWORD ?? 'Student@2026',
        role: 'student' as const,
        phone: '+91 98444 55667',
        track: 'Applied AI & Data Intelligence',
        bio: 'Data analyst transitioning into applied deep learning and MLOps.',
      },
    ];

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

  // 4. Seed public catalog (courses, programs, mentors, resources)
  for (const course of SEED_COURSES) {
    if (!repos.courses.findById(course.id)) {
      const validInstructor =
        course.instructorId && repos.users.findById(course.instructorId)
          ? course.instructorId
          : null;
      repos.courses.create({ ...course, instructorId: validInstructor });
    }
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

  // 5. Seed development academic activity (batches, sessions, enrollments, assignments, etc.)
  if (appEnv.NODE_ENV === 'development' || appEnv.NODE_ENV === 'test') {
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
        link: '/student',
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
