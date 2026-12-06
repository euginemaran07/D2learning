import crypto from 'node:crypto';
import fs from 'node:fs';
import { Router } from 'express';
import { z } from 'zod';
import {
  classTimingCreateSchema,
  courseRegistrationCreateSchema,
  courseRegistrationUpdateSchema,
  documentCreateSchema,
  documentSendSchema,
  heroSlideCreateSchema,
  heroSlideUpdateSchema,
  invoiceCreateSchema,
  invoiceUpdateSchema,
  paginationQuerySchema,
  parentLinkSchema,
  studentProfileUpdateSchema,
} from '../../shared/schemas';
import type { ParentChildSummaryDTO } from '../../shared/types/domain';
import type { AppContainer } from '../container';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { getInitials, hashPassword, toCsv } from '../utils/crypto';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';

function resolveRangeBounds(
  range: string | undefined,
  from?: string,
  to?: string
): { sinceIso: string | null; untilIso: string | null } {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (range) {
    case 'today':
      return { sinceIso: startOfToday.toISOString(), untilIso: now.toISOString() };
    case '7d':
      return {
        sinceIso: new Date(now.getTime() - 7 * 86_400_000).toISOString(),
        untilIso: now.toISOString(),
      };
    case '30d':
      return {
        sinceIso: new Date(now.getTime() - 30 * 86_400_000).toISOString(),
        untilIso: now.toISOString(),
      };
    case '90d':
      return {
        sinceIso: new Date(now.getTime() - 90 * 86_400_000).toISOString(),
        untilIso: now.toISOString(),
      };
    case '1y':
      return {
        sinceIso: new Date(now.getTime() - 365 * 86_400_000).toISOString(),
        untilIso: now.toISOString(),
      };
    case 'custom':
      return {
        sinceIso: from ? new Date(from).toISOString() : null,
        untilIso: to ? new Date(`${to}T23:59:59.999Z`).toISOString() : null,
      };
    case 'all':
    default:
      return { sinceIso: null, untilIso: null };
  }
}

export function createPlatformRouter(container: AppContainer): Router {
  const router = Router();

  function assertParentEnabled(): void {
    const settings = container.repos.settings.getSiteSettings();
    const enabled =
      container.env.ENABLE_PARENT_PORTAL && (settings.enableParentPortal ?? true);
    if (!enabled) {
      throw new ForbiddenError('Parent portal is currently disabled by administrator');
    }
  }

  // Public runtime platform config (includes parent portal flag + hero slides + public announcements)
  router.get('/public/config', (_req, res) => {
    const settings = container.repos.settings.getSiteSettings();
    const publicAnnouncements = container.repos.announcements
      .list({ page: 1, limit: 20 })
      .data.filter((a) => a.targetRole === 'all' && a.courseId === null)
      .slice(0, 5);
    res.json({
      data: {
        enableParentPortal:
          container.env.ENABLE_PARENT_PORTAL && (settings.enableParentPortal ?? true),
        settings,
        heroSlides: container.repos.heroSlides.list(false),
        publicAnnouncements,
      },
    });
  });

  // Hero Slides
  router.get('/hero-slides', optionalAuth(container), (req, res) => {
    const includeInactive = req.user?.role === 'admin' && req.query.all === 'true';
    res.json({ data: container.repos.heroSlides.list(includeInactive) });
  });

  router.post(
    '/hero-slides',
    authenticate(container),
    requireRole('admin'),
    validateBody(heroSlideCreateSchema),
    (req, res) => {
      const created = container.repos.heroSlides.create({
        id: crypto.randomUUID(),
        ...req.body,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/hero-slides/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(heroSlideUpdateSchema),
    (req, res) => {
      const updated = container.repos.heroSlides.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Hero slide not found');
      res.json({ data: updated });
    }
  );

  router.delete(
    '/hero-slides/:id',
    authenticate(container),
    requireRole('admin'),
    (req, res) => {
      if (!container.repos.heroSlides.delete(String(req.params.id))) {
        throw new NotFoundError('Hero slide not found');
      }
      res.status(204).send();
    }
  );

  // Admin Dashboard Overview (range-filtered KPIs + 6-month trends + activity)
  router.get('/admin/overview', authenticate(container), requireRole('admin'), (req, res) => {
    const range = typeof req.query.range === 'string' ? req.query.range : 'all';
    const from = typeof req.query.from === 'string' ? req.query.from : undefined;
    const to = typeof req.query.to === 'string' ? req.query.to : undefined;
    const { sinceIso, untilIso } = resolveRangeBounds(range, from, to);

    const counts = container.repos.users.countByRole();
    const activeCourses = container.repos.courses.countActive();

    const enrollmentCountAll = (
      container.db.prepare('SELECT COUNT(*) AS cnt FROM enrollments').get() as {
        cnt: number;
      }
    ).cnt;

    const enrollmentRangeRow = sinceIso
      ? (container.db
          .prepare(
            'SELECT COUNT(*) AS cnt FROM enrollments WHERE created_at >= ? AND created_at <= ?'
          )
          .get(sinceIso, untilIso ?? new Date().toISOString()) as { cnt: number })
      : { cnt: enrollmentCountAll };

    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todaysClasses = (
      container.db
        .prepare('SELECT COUNT(*) AS cnt FROM sessions WHERE substr(session_date, 1, 10) = ?')
        .get(todayPrefix) as { cnt: number }
    ).cnt;

    const invoices = container.repos.invoices.list({
      page: 1,
      limit: 100,
      sinceIso: sinceIso ?? undefined,
      untilIso: untilIso ?? undefined,
    }).data;

    const paidInvoices = invoices.filter((i) => i.status === 'paid');
    const pendingInvoices = invoices.filter((i) => i.status === 'pending');
    const feeCollectionsInr = paidInvoices.reduce((acc, i) => acc + i.amountInr, 0);

    const attTotal = (
      container.db.prepare('SELECT COUNT(*) AS cnt FROM attendance').get() as {
        cnt: number;
      }
    ).cnt;
    const attPresent = (
      container.db
        .prepare("SELECT COUNT(*) AS cnt FROM attendance WHERE status IN ('present', 'late')")
        .get() as { cnt: number }
    ).cnt;
    const attendanceRatePercent =
      attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 100;

    const pendingInquiries = container.repos.counseling.countOpen();

    // Build 6-month trend buckets
    const trends: { month: string; enrollments: number; revenueInr: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const enrCnt = (
        container.db
          .prepare(
            "SELECT COUNT(*) AS cnt FROM enrollments WHERE strftime('%Y-%m', created_at) = ?"
          )
          .get(ym) as { cnt: number }
      ).cnt;
      const regCnt = (
        container.db
          .prepare(
            "SELECT COUNT(*) AS cnt FROM course_registrations WHERE strftime('%Y-%m', created_at) = ?"
          )
          .get(ym) as { cnt: number }
      ).cnt;
      const revSum = (
        container.db
          .prepare(
            "SELECT COALESCE(SUM(amount_inr), 0) AS total FROM invoices WHERE status = 'paid' AND strftime('%Y-%m', COALESCE(paid_at, created_at)) = ?"
          )
          .get(ym) as { total: number }
      ).total;
      trends.push({
        month: label,
        enrollments: enrCnt + regCnt,
        revenueInr: revSum,
      });
    }

    const recentInquiries = container.repos.counseling.list({
      page: 1,
      limit: 8,
    }).data;

    res.json({
      data: {
        range,
        kpis: {
          totalStudents: counts.student,
          facultyCount: counts.teacher,
          parentAccounts: counts.parent,
          totalEnrollments: enrollmentCountAll,
          enrollmentsInRange: enrollmentRangeRow.cnt,
          activeCourses,
          todaysClasses,
          feeCollectionsInr,
          paidInvoicesCount: paidInvoices.length,
          pendingInvoicesCount: pendingInvoices.length,
          attendanceRatePercent,
          sessionsLogged: attTotal,
          pendingInquiries,
        },
        trends,
        recentInquiries,
        recentPayments: invoices.slice(0, 8),
      },
    });
  });

  // Teacher Dashboard Overview
  router.get(
    '/teacher/overview',
    authenticate(container),
    requireRole('teacher', 'admin'),
    (req, res) => {
      const teacherId = req.user!.sub;
      const students = container.repos.studentProfiles.list({
        page: 1,
        limit: 100,
        teacherId,
      });
      const batches = container.repos.batches.list({
        page: 1,
        limit: 50,
        teacherId,
      });
      const courses = container.repos.courses.list({
        page: 1,
        limit: 50,
        instructorId: teacherId,
        status: 'all',
      }).data;
      const sessions = container.repos.sessions.list({
        page: 1,
        limit: 50,
        teacherId,
      }).data;

      const todayPrefix = new Date().toISOString().slice(0, 10);
      const todaysClasses = sessions.filter((s) => s.sessionDate.startsWith(todayPrefix));

      const attRows = container.db
        .prepare(
          `SELECT a.status
           FROM attendance a
           JOIN sessions s ON s.id = a.session_id
           LEFT JOIN batches b ON b.id = s.batch_id
           JOIN courses c ON c.id = s.course_id
           WHERE s.teacher_id = ? OR b.teacher_id = ? OR c.instructor_id = ?`
        )
        .all(teacherId, teacherId, teacherId) as { status: string }[];
      const attPresent = attRows.filter(
        (r) => r.status === 'present' || r.status === 'late'
      ).length;
      const attendanceRatePercent =
        attRows.length > 0 ? Math.round((attPresent / attRows.length) * 100) : 100;

      const courseModules = courses.reduce((sum, c) => sum + (c.modulesCount ?? 42), 0);
      const notices = container.repos.announcements.list({
        page: 1,
        limit: 10,
        role: 'teacher',
      }).data;
      const documents = container.repos.documents.list({
        page: 1,
        limit: 20,
        uploaderId: teacherId,
      }).data;

      res.json({
        data: {
          kpis: {
            activeStudents: students.meta.total,
            liveBatches: batches.meta.total,
            courseModules,
            attendanceRatePercent,
          },
          todaysClasses,
          notices,
          documents,
        },
      });
    }
  );

  // Student Dashboard Overview
  router.get(
    '/student/overview',
    authenticate(container),
    requireRole('student'),
    (req, res) => {
      const studentId = req.user!.sub;
      let profile = container.repos.studentProfiles.findByUserId(studentId);
      if (!profile) {
        profile = container.repos.studentProfiles.upsert({ userId: studentId });
      }
      const classes = container.repos.sessions.list({
        page: 1,
        limit: 20,
        studentId,
      }).data;
      const nowMs = Date.now();
      const upcoming = classes.filter(
        (c) => new Date(c.sessionDate).getTime() + c.durationMinutes * 60_000 >= nowMs
      );
      const documents = container.repos.documents.list({
        page: 1,
        limit: 20,
        studentId,
      }).data;
      const notices = container.repos.announcements.list({
        page: 1,
        limit: 10,
        role: 'student',
      }).data;
      const assignmentsCount = container.repos.assignments.list({
        page: 1,
        limit: 50,
        studentId,
      }).meta.total;
      const attRecords = container.repos.attendance.listByStudent(studentId);
      const presentCount = attRecords.filter(
        (r) => r.status === 'present' || r.status === 'late'
      ).length;
      const attendancePercent =
        attRecords.length > 0 ? Math.round((presentCount / attRecords.length) * 100) : 100;

      res.json({
        data: {
          profile,
          nextSession: upcoming[0] ?? null,
          classes,
          documents,
          notices,
          assignmentsCount,
          attendancePercent,
        },
      });
    }
  );

  // Parent Dashboard Overview & Receipts (strictly scoped to linked students)
  router.get(
    '/parent/overview',
    authenticate(container),
    requireRole('parent'),
    (req, res) => {
      assertParentEnabled();
      const parentId = req.user!.sub;
      const children = container.repos.parentStudents.listByParent(parentId);
      if (children.length === 0) {
        res.json({ data: { children: [], activeChild: null } });
        return;
      }

      const requestedStudentId =
        typeof req.query.studentId === 'string' && req.query.studentId
          ? req.query.studentId
          : children[0]!.studentId;

      if (!container.repos.parentStudents.isParentOfStudent(parentId, requestedStudentId)) {
        throw new ForbiddenError('You are not linked to the requested student');
      }

      let studentProfile = container.repos.studentProfiles.findByUserId(requestedStudentId);
      if (!studentProfile) {
        studentProfile = container.repos.studentProfiles.upsert({
          userId: requestedStudentId,
        });
      }

      const classes = container.repos.sessions.list({
        page: 1,
        limit: 30,
        studentId: requestedStudentId,
      }).data;
      const todayPrefix = new Date().toISOString().slice(0, 10);
      const todaysClasses = classes.filter((c) => c.sessionDate.startsWith(todayPrefix));
      const attendanceRecords = container.repos.attendance.listByStudent(requestedStudentId);
      const presentCount = attendanceRecords.filter(
        (a) => a.status === 'present' || a.status === 'late'
      ).length;
      const attendancePercent =
        attendanceRecords.length > 0
          ? Math.round((presentCount / attendanceRecords.length) * 100)
          : 100;

      const assignments = container.repos.assignments.list({
        page: 1,
        limit: 50,
        studentId: requestedStudentId,
      }).data;
      const submissions = container.repos.submissions.list({
        page: 1,
        limit: 50,
        studentId: requestedStudentId,
      }).data;
      const submittedIds = new Set(submissions.map((s) => s.assignmentId));
      const pendingHomeworkCount = assignments.filter((a) => !submittedIds.has(a.id)).length;

      const invoices = container.repos.invoices.list({
        page: 1,
        limit: 30,
        studentId: requestedStudentId,
      }).data;
      const notices = container.repos.announcements.list({
        page: 1,
        limit: 15,
        role: 'parent',
      }).data;

      const activeChild: ParentChildSummaryDTO = {
        student: studentProfile,
        attendancePercent,
        sessionsLogged: attendanceRecords.length,
        pendingHomeworkCount,
        latestInvoice: invoices[0] ?? null,
        todaysClasses,
        upcomingClasses: classes,
        notices,
        invoices,
        attendanceRecords,
        assignments,
      };

      res.json({ data: { children, activeChild } });
    }
  );

  // Course Registrations (Leads) & Convert-to-Student
  router.get(
    '/registrations/export',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const { data } = container.repos.registrations.list({ page: 1, limit: 100 });
      const csv = toCsv(
        [
          'ID',
          'Parent',
          'Student',
          'Email',
          'Phone',
          'Program Level',
          'Batch Preference',
          'Status',
          'Created',
        ],
        data.map((r) => [
          r.id,
          r.parentName,
          r.studentName,
          r.email,
          r.phone,
          r.programLevel,
          r.batchPreference,
          r.status,
          r.createdAt,
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="course-registrations.csv"');
      res.send(csv);
    }
  );

  router.get(
    '/registrations',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema
          .extend({
            status: z.string().optional(),
            programLevel: z.string().optional(),
            courseId: z.string().optional(),
          })
          .parse(req.query);
        res.json(container.repos.registrations.list(q));
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/registrations',
    optionalAuth(container),
    validateBody(courseRegistrationCreateSchema),
    (req, res) => {
      const created = container.repos.registrations.create({
        id: crypto.randomUUID(),
        parentName: req.body.parentName,
        studentName: req.body.studentName,
        email: req.body.email,
        phone: req.body.phone,
        programLevel: req.body.programLevel,
        courseId: req.body.courseId ?? null,
        batchPreference: req.body.batchPreference,
        notes: req.body.notes ?? null,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/registrations/:id',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(courseRegistrationUpdateSchema),
    (req, res) => {
      const updated = container.repos.registrations.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Registration not found');
      res.json({ data: updated });
    }
  );

  router.post(
    '/registrations/:id/convert',
    authenticate(container),
    requireRole('admin'),
    async (req, res, next) => {
      try {
        const reg = container.repos.registrations.findById(String(req.params.id));
        if (!reg) throw new NotFoundError('Registration not found');

        let student = container.repos.users.findByEmail(reg.email);
        if (!student) {
          const passwordHash = await hashPassword('Student@2026');
          const createdUser = container.repos.users.create({
            id: crypto.randomUUID(),
            name: reg.studentName,
            email: reg.email,
            passwordHash,
            role: 'student',
            phone: reg.phone,
            track: reg.programLevel,
            bio: `Converted from registration (${reg.parentName})`,
            avatarInitials: getInitials(reg.studentName),
            emailVerified: true,
          });
          student = container.repos.users.findById(createdUser.id)!;
        }

        const profile = container.repos.studentProfiles.upsert({
          userId: student.id,
          courseId: reg.courseId,
          levelLabel: reg.programLevel,
        });

        if (
          reg.courseId &&
          !container.repos.enrollments.findByUserAndCourse(student.id, reg.courseId)
        ) {
          container.repos.enrollments.create({
            id: crypto.randomUUID(),
            userId: student.id,
            courseId: reg.courseId,
            batchId: null,
            applicantName: reg.studentName,
            applicantEmail: reg.email,
            status: 'approved',
            paymentStatus: 'pending',
          });
        }

        const updatedReg = container.repos.registrations.update(reg.id, {
          status: 'converted',
          convertedUserId: student.id,
        });

        container.repos.auditLogs.log({
          id: crypto.randomUUID(),
          actorId: req.user!.sub,
          action: 'REGISTRATION_CONVERTED',
          entityType: 'course_registration',
          entityId: reg.id,
          metadata: { studentId: student.id, rollNo: profile.rollNo },
          ipAddress: req.ip,
        });

        res.json({
          data: { registration: updatedReg, studentId: student.id, rollNo: profile.rollNo },
        });
      } catch (err) {
        next(err);
      }
    }
  );

  // Class Timings & Slots
  router.get('/class-timings', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ courseId: z.string().optional(), teacherId: z.string().optional() })
        .parse(req.query);
      const teacherFilter = req.user!.role === 'teacher' ? req.user!.sub : q.teacherId;
      res.json(
        container.repos.classTimings.list({
          ...q,
          teacherId: teacherFilter,
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/class-timings',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(classTimingCreateSchema),
    (req, res) => {
      const teacherId =
        req.user!.role === 'teacher' ? req.user!.sub : (req.body.teacherId ?? null);
      const created = container.repos.classTimings.create({
        id: crypto.randomUUID(),
        ...req.body,
        teacherId,
      });
      res.status(201).json({ data: created });
    }
  );

  router.delete(
    '/class-timings/:id',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const existing = container.repos.classTimings.findById(String(req.params.id));
      if (!existing) throw new NotFoundError('Class timing not found');
      if (req.user!.role === 'teacher' && existing.teacherId !== req.user!.sub) {
        throw new ForbiddenError('You can only delete your own class timings');
      }
      container.repos.classTimings.delete(existing.id);
      res.status(204).send();
    }
  );

  // Documents Hub & Secure Web-View-Only Inline Streaming
  router.get('/documents', optionalAuth(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          visibility: z.enum(['public', 'enrolled', 'selected', 'all']).optional(),
          courseId: z.string().optional(),
        })
        .parse(req.query);

      if (!req.user) {
        res.json(
          container.repos.documents.list({
            ...q,
            visibility: 'public',
          })
        );
        return;
      }

      if (req.user.role === 'admin') {
        res.json(container.repos.documents.list(q));
        return;
      }

      if (req.user.role === 'teacher') {
        res.json(
          container.repos.documents.list({
            ...q,
            uploaderId: req.user.sub,
          })
        );
        return;
      }

      res.json(
        container.repos.documents.list({
          ...q,
          studentId: req.user.sub,
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/documents',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(documentCreateSchema),
    (req, res) => {
      const file = container.repos.files.findById(req.body.fileId);
      if (!file) throw new NotFoundError('Uploaded file not found');
      const created = container.repos.documents.create({
        id: crypto.randomUUID(),
        title: req.body.title,
        description: req.body.description,
        docType: req.body.docType,
        visibility: req.body.visibility,
        webViewOnly: req.body.webViewOnly,
        courseId: req.body.courseId ?? null,
        fileId: file.id,
        uploadedBy: req.user!.sub,
      });
      res.status(201).json({ data: created });
    }
  );

  router.post(
    '/documents/:id/send',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(documentSendSchema),
    (req, res) => {
      const doc = container.repos.documents.findById(String(req.params.id));
      if (!doc) throw new NotFoundError('Document not found');
      if (req.user!.role === 'teacher' && doc.uploadedBy !== req.user!.sub) {
        throw new ForbiddenError('You can only distribute your own teaching documents');
      }

      const recipientIds = new Set<string>(req.body.studentIds ?? []);
      if (req.body.batchId) {
        const rows = container.db
          .prepare(
            "SELECT user_id FROM enrollments WHERE batch_id = ? AND status IN ('approved', 'completed')"
          )
          .all(req.body.batchId) as { user_id: string }[];
        for (const row of rows) recipientIds.add(row.user_id);
      }

      if (recipientIds.size === 0) {
        throw new BadRequestError('Select at least one student or active batch');
      }

      const ids = Array.from(recipientIds);
      const count = container.repos.documents.sendToStudents(doc.id, ids, req.user!.sub);

      for (const sid of ids) {
        container.repos.notifications.create({
          id: crypto.randomUUID(),
          userId: sid,
          title: `New study document: ${doc.title}`,
          body: `${doc.docType} shared with you (Web View Only).`,
          link: '/student/documents',
        });
      }

      res.json({ data: { sentCount: count, totalRecipients: ids.length } });
    }
  );

  router.delete(
    '/documents/:id',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const doc = container.repos.documents.findById(String(req.params.id));
      if (!doc) throw new NotFoundError('Document not found');
      if (req.user!.role === 'teacher' && doc.uploadedBy !== req.user!.sub) {
        throw new ForbiddenError('You can only delete your own documents');
      }
      container.repos.documents.delete(doc.id);
      res.status(204).send();
    }
  );

  // Secure inline-only document view stream (no attachment disposition, audit-logged)
  router.get('/documents/:id/view', optionalAuth(container), (req, res) => {
    const doc = container.repos.documents.findById(String(req.params.id));
    if (!doc) throw new NotFoundError('Document not found');

    if (doc.visibility !== 'public') {
      if (!req.user) {
        throw new ForbiddenError('Sign in required to view this document');
      }
      const isStaffOrOwner =
        req.user.role === 'admin' ||
        (req.user.role === 'teacher' && doc.uploadedBy === req.user.sub);
      const isDirectRecipient = container.repos.documents.isRecipient(doc.id, req.user.sub);
      const isEnrolled =
        doc.visibility === 'enrolled' &&
        doc.courseId !== null &&
        container.repos.enrollments.isUserEnrolledInCourse(req.user.sub, doc.courseId);

      let isParentAllowed = false;
      if (req.user.role === 'parent') {
        const linked = container.repos.parentStudents.listByParent(req.user.sub);
        isParentAllowed = linked.some(
          (l) =>
            container.repos.documents.isRecipient(doc.id, l.studentId) ||
            (doc.visibility === 'enrolled' &&
              doc.courseId !== null &&
              container.repos.enrollments.isUserEnrolledInCourse(l.studentId, doc.courseId))
        );
      }

      if (!isStaffOrOwner && !isDirectRecipient && !isEnrolled && !isParentAllowed) {
        throw new ForbiddenError('You do not have permission to view this document');
      }
    }

    const file = container.repos.files.findById(doc.fileId);
    if (!file || !container.services.storage.fileExists(file.storedName)) {
      throw new NotFoundError('Stored document file is unavailable');
    }

    const viewerName = req.user ? `${req.user.name} (${req.user.sub})` : 'Public Visitor';

    container.repos.documents.logView({
      id: crypto.randomUUID(),
      documentId: doc.id,
      viewerId: req.user?.sub ?? null,
      viewerName,
      ipAddress: req.ip ?? null,
    });
    container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: req.user?.sub ?? null,
      action: 'DOCUMENT_VIEWED',
      entityType: 'document',
      entityId: doc.id,
      metadata: { title: doc.title, webViewOnly: doc.webViewOnly },
      ipAddress: req.ip,
    });

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(container.services.storage.getFilePath(file.storedName)).pipe(res);
  });

  router.get(
    '/documents/:id/views',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const doc = container.repos.documents.findById(String(req.params.id));
      if (!doc) throw new NotFoundError('Document not found');
      if (req.user!.role === 'teacher' && doc.uploadedBy !== req.user!.sub) {
        throw new ForbiddenError('You can only inspect view logs for your own documents');
      }
      res.json({
        data: container.repos.documents.listViews(doc.id),
        recipients: container.repos.documents.listRecipients(doc.id),
      });
    }
  );

  // Invoices / Fees & Official Receipts
  router.get(
    '/invoices/export',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const { data } = container.repos.invoices.list({ page: 1, limit: 100 });
      const csv = toCsv(
        [
          'Receipt No',
          'Student',
          'Email',
          'Course',
          'Amount INR',
          'Status',
          'Due Date',
          'Paid At',
        ],
        data.map((i) => [
          i.receiptNo,
          i.studentName ?? i.studentId,
          i.studentEmail ?? '',
          i.courseTitle ?? '',
          i.amountInr,
          i.status,
          i.dueDate,
          i.paidAt ?? '',
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="invoices.csv"');
      res.send(csv);
    }
  );

  router.get('/invoices', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          status: z.enum(['pending', 'paid', 'waived', 'refunded', 'all']).optional(),
          studentId: z.string().optional(),
        })
        .parse(req.query);

      if (req.user!.role === 'student') {
        res.json(container.repos.invoices.list({ ...q, studentId: req.user!.sub }));
        return;
      }

      if (req.user!.role === 'parent') {
        assertParentEnabled();
        const children = container.repos.parentStudents.listByParent(req.user!.sub);
        const target = q.studentId ?? children[0]?.studentId;
        if (
          !target ||
          !container.repos.parentStudents.isParentOfStudent(req.user!.sub, target)
        ) {
          throw new ForbiddenError('You do not have access to this student’s invoices');
        }
        res.json(container.repos.invoices.list({ ...q, studentId: target }));
        return;
      }

      res.json(container.repos.invoices.list(q));
    } catch (err) {
      next(err);
    }
  });

  router.get('/invoices/:id/receipt', authenticate(container), (req, res) => {
    const invoice = container.repos.invoices.findById(String(req.params.id));
    if (!invoice) throw new NotFoundError('Invoice not found');

    if (req.user!.role === 'student' && invoice.studentId !== req.user!.sub) {
      throw new ForbiddenError('You can only view your own receipts');
    }
    if (req.user!.role === 'parent') {
      assertParentEnabled();
      if (
        !container.repos.parentStudents.isParentOfStudent(req.user!.sub, invoice.studentId)
      ) {
        throw new ForbiddenError('You can only view receipts for your linked children');
      }
    }
    res.json({ data: invoice, settings: container.repos.settings.getSiteSettings() });
  });

  router.post(
    '/invoices',
    authenticate(container),
    requireRole('admin'),
    validateBody(invoiceCreateSchema),
    (req, res) => {
      const receiptNo = `D2R-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const created = container.repos.invoices.create({
        id: crypto.randomUUID(),
        receiptNo,
        studentId: req.body.studentId,
        courseId: req.body.courseId ?? null,
        amountInr: req.body.amountInr,
        status: req.body.status,
        description: req.body.description,
        dueDate: req.body.dueDate,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/invoices/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(invoiceUpdateSchema),
    (req, res) => {
      const updated = container.repos.invoices.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Invoice not found');
      res.json({ data: updated });
    }
  );

  // Student Profiles & Weekly Milestones (Admin + Assigned Teacher)
  router.get(
    '/student-profiles',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema
          .extend({ courseId: z.string().optional() })
          .parse(req.query);
        const teacherId = req.user!.role === 'teacher' ? req.user!.sub : undefined;
        res.json(container.repos.studentProfiles.list({ ...q, teacherId }));
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/student-profiles/:userId',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(studentProfileUpdateSchema),
    (req, res) => {
      const studentId = String(req.params.userId);
      const user = container.repos.users.findById(studentId);
      if (!user || user.role !== 'student') throw new NotFoundError('Student not found');

      if (req.user!.role === 'teacher') {
        const existingProfile = container.repos.studentProfiles.findByUserId(studentId);
        const teacherRoster = container.repos.studentProfiles.list({
          page: 1,
          limit: 100,
          teacherId: req.user!.sub,
        }).data;
        const ownsStudent =
          existingProfile?.teacherId === req.user!.sub ||
          teacherRoster.some((s) => s.userId === studentId);
        if (!ownsStudent) {
          throw new ForbiddenError(
            'You can only update milestones for your assigned students'
          );
        }
      }

      const updated = container.repos.studentProfiles.upsert({
        userId: studentId,
        ...req.body,
      });
      res.json({ data: updated });
    }
  );

  // Parent-Student Linking
  router.get(
    '/parent-links',
    authenticate(container),
    requireRole('admin'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema.parse(req.query);
        res.json(container.repos.parentStudents.listAll(q));
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/parent-links',
    authenticate(container),
    requireRole('admin'),
    validateBody(parentLinkSchema),
    (req, res) => {
      const parent = container.repos.users.findById(req.body.parentId);
      const student = container.repos.users.findById(req.body.studentId);
      if (!parent || parent.role !== 'parent') {
        throw new BadRequestError('Target parent account not found');
      }
      if (!student || student.role !== 'student') {
        throw new BadRequestError('Target student account not found');
      }
      if (container.repos.parentStudents.isParentOfStudent(parent.id, student.id)) {
        throw new ConflictError('Parent and student are already linked');
      }
      const created = container.repos.parentStudents.link({
        id: crypto.randomUUID(),
        parentId: parent.id,
        studentId: student.id,
        relationship: req.body.relationship,
      });
      res.status(201).json({ data: created });
    }
  );

  router.delete('/parent-links', authenticate(container), requireRole('admin'), (req, res) => {
    const parentId = typeof req.query.parentId === 'string' ? req.query.parentId : '';
    const studentId = typeof req.query.studentId === 'string' ? req.query.studentId : '';
    if (!parentId || !studentId) throw new BadRequestError('parentId and studentId required');
    container.repos.parentStudents.unlink(parentId, studentId);
    res.status(204).send();
  });

  return router;
}
