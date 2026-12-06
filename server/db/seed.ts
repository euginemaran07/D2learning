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
  // Clean up legacy programming-demo course IDs if upgrading an existing local DB
  const legacyDemoCourseIds = [
    'fullstack-web-mastery',
    'applied-ai-bootcamp',
    'embedded-robotics-iot',
    'core-stem-math',
    'executive-communication-placement',
    'python-cloud-microservices',
    'git-linux-sprint',
    'sql-analytics-track',
  ];
  const deleteLegacyCourse = db.prepare('DELETE FROM courses WHERE id = ?');
  for (const legacyId of legacyDemoCourseIds) {
    deleteLegacyCourse.run(legacyId);
  }

  for (const course of SEED_COURSES) {
    if (!repos.courses.findById(course.id)) {
      const validInstructor =
        course.instructorId && repos.users.findById(course.instructorId)
          ? course.instructorId
          : null;
      repos.courses.create({
        ...course,
        instructorId: validInstructor,
      });
    }
  }

  if (repos.heroSlides.list(true).length === 0) {
    repos.heroSlides.create({
      id: 'slide-1',
      pill: 'D2 LEARNING ROOT ACADEMY',
      title: 'Learn the Easy Way. Fear No Math.',
      subtitle:
        'Abacus, Vedic Maths, Finger Math, Rubik’s Cube, Jolly Phonics, Tamil & Hindi classes for ages 6–15 in English & Tamil.',
      imageUrl: '/media/d2_logo_icon-256.webp',
      primaryLabel: 'Explore Courses',
      primaryLink: '/courses',
      secondaryLabel: 'Book a Free Demo',
      secondaryLink: '/contact',
      sortOrder: 0,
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
        courseId: 'abacus-kids',
        name: 'Weekend Abacus Batch · Ages 7–10',
        scheduleLabel: 'Sat & Sun · 10:00 AM – 11:30 AM IST',
        teacherId: 'user-teacher-arun',
        startDate: '2026-12-06',
        endDate: '2027-02-28',
        capacity: 20,
        status: 'active',
      });
    }

    if (!repos.batches.findById('batch-ai-evening-1')) {
      repos.batches.create({
        id: 'batch-ai-evening-1',
        courseId: 'jolly-phonics-kids',
        name: 'Weekday Phonics Batch · Evening',
        scheduleLabel: 'Tue & Thu · 5:30 PM – 6:30 PM IST',
        teacherId: 'user-teacher-sharma',
        startDate: '2026-12-08',
        endDate: '2027-03-25',
        capacity: 15,
        status: 'active',
      });
    }

    if (!repos.sessions.findById('session-fs-1')) {
      repos.sessions.create({
        id: 'session-fs-1',
        batchId: 'batch-fs-weekend-1',
        courseId: 'abacus-kids',
        title: 'Abacus Place Value & Small Friends Formulas',
        sessionDate: '2026-12-06T10:00:00+05:30',
        durationMinutes: 60,
        meetingUrl: 'https://meet.d2learning.in/abacus-batch-1',
        notes: 'Keep your 10-bead abacus or virtual abacus ready.',
      });
      repos.sessions.create({
        id: 'session-fs-2',
        batchId: 'batch-fs-weekend-1',
        courseId: 'abacus-kids',
        title: 'Big Friends Addition & Mental Visualization',
        sessionDate: '2026-12-13T10:00:00+05:30',
        durationMinutes: 60,
        meetingUrl: 'https://meet.d2learning.in/abacus-batch-1',
        notes: 'Timed 2-digit mental flash drill.',
      });
    }

    if (!repos.sessions.findById('session-ai-1')) {
      repos.sessions.create({
        id: 'session-ai-1',
        batchId: 'batch-ai-evening-1',
        courseId: 'jolly-phonics-kids',
        title: 'Group 2 & 3 Letter Sounds and Word Blending',
        sessionDate: '2026-12-08T17:30:00+05:30',
        durationMinutes: 60,
        meetingUrl: 'https://meet.d2learning.in/phonics-batch-1',
        notes: 'Practice sound actions and 3-letter blending.',
      });
    }

    if (!repos.enrollments.findByUserAndCourse('user-student-rohan', 'abacus-kids')) {
      repos.enrollments.create({
        id: 'enr-rohan-fs',
        userId: 'user-student-rohan',
        courseId: 'abacus-kids',
        batchId: 'batch-fs-weekend-1',
        applicantName: 'Rohan Mehta',
        applicantEmail: 'rohan.student@d2learning.in',
        status: 'approved',
        paymentStatus: 'paid',
      });
      repos.enrollments.update('enr-rohan-fs', { progressPercent: 45 });
    }

    if (!repos.enrollments.findByUserAndCourse('user-student-ananya', 'jolly-phonics-kids')) {
      repos.enrollments.create({
        id: 'enr-ananya-ai',
        userId: 'user-student-ananya',
        courseId: 'jolly-phonics-kids',
        batchId: 'batch-ai-evening-1',
        applicantName: 'Ananya Verma',
        applicantEmail: 'ananya.student@d2learning.in',
        status: 'approved',
        paymentStatus: 'paid',
      });
      repos.enrollments.update('enr-ananya-ai', { progressPercent: 30 });
    }

    if (!repos.enrollments.findByUserAndCourse('user-student-ananya', 'vedic-maths-kids')) {
      repos.enrollments.create({
        id: 'enr-ananya-stem',
        userId: 'user-student-ananya',
        courseId: 'vedic-maths-kids',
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
        courseId: 'abacus-kids',
        batchId: 'batch-fs-weekend-1',
        teacherId: 'user-teacher-arun',
        title: 'Abacus Practice Sheet: 2-Digit Addition with Small Friends',
        description:
          'Complete 20 mental sums using the Virtual Abacus and note your completion time.',
        dueDate: '2026-12-20',
        maxPoints: 100,
      });
    }

    if (!repos.assignments.findById('assign-ai-1')) {
      repos.assignments.create({
        id: 'assign-ai-1',
        courseId: 'jolly-phonics-kids',
        batchId: 'batch-ai-evening-1',
        teacherId: 'user-teacher-sharma',
        title: 'Phonics Blending Practice: Consonant-Vowel-Consonant Words',
        description:
          'Read aloud 15 blending words and record your tricky-word spelling practice.',
        dueDate: '2026-12-22',
        maxPoints: 100,
      });
    }

    if (!repos.submissions.findByAssignmentAndStudent('assign-fs-1', 'user-student-rohan')) {
      repos.submissions.upsertSubmission({
        id: 'sub-rohan-fs-1',
        assignmentId: 'assign-fs-1',
        studentId: 'user-student-rohan',
        contentText: 'Completed all 20 Abacus small-friends sums cleanly.',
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
        track: 'Abacus & Mental Math',
        topic: 'Level 2 speed drill readiness',
        preferredSlot: 'Tomorrow · 4:30 PM IST',
      });
      repos.counseling.update('cns-demo-1', {
        counselorId: 'user-teacher-arun',
        status: 'scheduled',
        notes: 'Demo / check-in scheduled.',
      });
    }

    if (repos.contacts.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.contacts.create({
        id: 'msg-demo-1',
        fullName: 'Karthik Rao',
        email: 'karthik.rao@example.com',
        phone: '+91 99001 12233',
        subject: 'Abacus & Vedic Maths',
        message: 'Looking for weekend Abacus and Finger Math batch timings for age 8.',
        whatsappConsent: true,
      });
    }

    if (repos.announcements.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.announcements.create({
        id: 'ann-demo-1',
        authorId: 'user-admin-root',
        title: 'Admissions Open 2026–2027 · New Batch Started',
        body: 'Admissions are open for 2026–2027! Join our ongoing Abacus, Vedic Maths, Finger Math, Phonics, and Rubik’s Cube sessions online or offline.',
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
        body: 'Your seat in Abacus Mastery (Weekend Batch) is confirmed.',
        link: '/student/dashboard',
      });
    }

    // 6. Seed student profiles, parent-student links, registrations, timings, invoices & sample PDF docs
    if (!repos.studentProfiles.findByUserId('user-student-rohan')) {
      repos.studentProfiles.upsert({
        userId: 'user-student-rohan',
        rollNo: 'D2L-2026-001',
        levelLabel: 'Level 2',
        courseId: 'abacus-kids',
        teacherId: 'user-teacher-arun',
        currentModule: 'Small Friends & Mental Bead Visualization',
        completedModules: 8,
        totalModules: 24,
        focusTopics: 'Small friends (+4, +3), 2-digit mental addition',
        practiceTasks: '10 minutes of daily Virtual Abacus bead visualization',
        homeSupportTip: 'Call out 5 single-digit numbers slowly for mental bead recall.',
      });
    }

    if (!repos.studentProfiles.findByUserId('user-student-ananya')) {
      repos.studentProfiles.upsert({
        userId: 'user-student-ananya',
        rollNo: 'D2L-2026-002',
        levelLabel: 'Level 1',
        courseId: 'jolly-phonics-kids',
        teacherId: 'user-teacher-sharma',
        currentModule: 'Group 2 & 3 Letter Sounds and Blending',
        completedModules: 6,
        totalModules: 24,
        focusTopics: 'Short vowel sounds, consonant blends, tricky words',
        practiceTasks: 'Read 10 CVC words aloud each evening',
        homeSupportTip: 'Ask your child to sound out short story words before reading fast.',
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
        programLevel: 'Ages 7–10',
        courseId: 'abacus-kids',
        batchPreference: 'Weekend Morning (Sat & Sun)',
        status: 'pending',
        notes: 'Requested free demo class before onboarding.',
      });
      repos.registrations.create({
        id: 'reg-demo-2',
        parentName: 'Deepa Nair',
        studentName: 'Diya Nair',
        email: 'deepa.nair@example.com',
        phone: '+91 98450 33445',
        programLevel: 'Ages 6–10',
        courseId: 'jolly-phonics-kids',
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
        endTime: '11:30 AM',
        courseId: 'abacus-kids',
        teacherId: 'user-teacher-arun',
        capacity: 20,
        isActive: true,
      });
      repos.classTimings.create({
        id: 'timing-2',
        dayOfWeek: 'Tue & Thu',
        startTime: '05:30 PM',
        endTime: '06:30 PM',
        courseId: 'jolly-phonics-kids',
        teacherId: 'user-teacher-sharma',
        capacity: 15,
        isActive: true,
      });
    }

    if (repos.invoices.list({ page: 1, limit: 1 }).meta.total === 0) {
      repos.invoices.create({
        id: 'inv-demo-1',
        receiptNo: 'D2R-2026-1001',
        studentId: 'user-student-rohan',
        courseId: 'abacus-kids',
        amountInr: 1500,
        status: 'paid',
        description: 'Abacus Mastery · Monthly Tuition',
        dueDate: '2026-12-01',
        paidAt: new Date(Date.now() - 10 * 86_400_000).toISOString(),
      });
      repos.invoices.create({
        id: 'inv-demo-2',
        receiptNo: 'D2R-2026-1002',
        studentId: 'user-student-ananya',
        courseId: 'jolly-phonics-kids',
        amountInr: 1200,
        status: 'pending',
        description: 'Jolly Phonics · Monthly Tuition',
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
        track: 'Finger Math',
        topic: 'Online workshop timing inquiry',
        preferredSlot: 'Afternoon · 4:30 PM IST',
        studentName: 'Kavya Iyer',
        levelCode: 'Ages 6–10',
        source: 'demo',
      });
      repos.counseling.create({
        id: 'cns-demo-3',
        studentId: null,
        fullName: 'Siddharth Joshi',
        phone: '+91 98200 77889',
        email: 'siddharth.j@example.com',
        track: "Rubik's Cube & Pyraminx",
        topic: 'Offline 11:00 AM workshop inquiry',
        preferredSlot: 'Saturday · 11:00 AM IST',
        studentName: 'Siddharth Joshi',
        levelCode: 'Ages 8–14',
        source: 'admission',
      });
    }

    if (repos.documents.list({ page: 1, limit: 1 }).meta.total === 0) {
      const worksheetBuf = buildMinimalPdfBuffer([
        'D2 Learning Root Academy - Abacus Practice Worksheet',
        'Topic: Small Friends Addition (+4 = +5 - 1, +3 = +5 - 2)',
        '1. Practice 10 rounds of single-digit flash sums.',
        '2. Keep thumb for lower beads and index finger for upper beads.',
        '3. Visualize the bead row cleanly before writing the answer.',
      ]);
      const publicGuideBuf = buildMinimalPdfBuffer([
        'D2 Learning Root Academy - Open Study Notes',
        'Guide: Abacus, Vedic Maths & Phonics Foundations',
        '1. Abacus: Visual place value and mental calculation',
        '2. Vedic Trick: Multiply any 2-digit number by 11 mentally',
        '3. Phonics: Blend 42 sounds smoothly into fluent reading',
      ]);

      const wsStored = await container.services.storage.saveFile({
        originalName: 'abacus-small-friends-worksheet.pdf',
        mimeType: 'application/pdf',
        buffer: worksheetBuf,
      });
      const wsFile = repos.files.create({
        id: 'file-ws-1',
        originalName: 'abacus-small-friends-worksheet.pdf',
        storedName: wsStored.storedName,
        mimeType: 'application/pdf',
        sizeBytes: wsStored.sizeBytes,
        visibility: 'enrolled',
        courseId: 'abacus-kids',
        uploadedBy: 'user-teacher-arun',
      });
      const wsDoc = repos.documents.create({
        id: 'doc-ws-1',
        title: 'Abacus Level 2: Small Friends Practice Worksheet',
        description: 'Weekly practice worksheet assigned by D2 Faculty (Web View Only).',
        docType: 'WORKSHEET',
        visibility: 'selected',
        webViewOnly: true,
        courseId: 'abacus-kids',
        fileId: wsFile.id,
        uploadedBy: 'user-teacher-arun',
      });
      repos.documents.sendToStudents(wsDoc.id, ['user-student-rohan'], 'user-teacher-arun');

      const pubStored = await container.services.storage.saveFile({
        originalName: 'd2-abacus-vedic-phonics-notes.pdf',
        mimeType: 'application/pdf',
        buffer: publicGuideBuf,
      });
      const pubFile = repos.files.create({
        id: 'file-pub-1',
        originalName: 'd2-abacus-vedic-phonics-notes.pdf',
        storedName: pubStored.storedName,
        mimeType: 'application/pdf',
        sizeBytes: pubStored.sizeBytes,
        visibility: 'public',
        courseId: null,
        uploadedBy: 'user-admin-root',
      });
      repos.documents.create({
        id: 'doc-pub-1',
        title: 'Abacus, Vedic Maths & Phonics Starter Notes',
        description: 'Open-access starter guide for students and parents (Web View Only).',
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
