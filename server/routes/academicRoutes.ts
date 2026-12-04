import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import {
  assignmentCreateSchema,
  attendanceMarkSchema,
  batchCreateSchema,
  enrollmentCreateSchema,
  enrollmentUpdateSchema,
  paginationQuerySchema,
  sessionCreateSchema,
  submissionCreateSchema,
  submissionGradeSchema,
} from '../../shared/schemas';
import type { AppContainer } from '../container';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { toCsv } from '../utils/crypto';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';

export function createAcademicRouter(container: AppContainer): Router {
  const router = Router();

  function assertTeacherOwnsCourseOrAdmin(
    userId: string,
    role: string,
    courseId: string
  ): void {
    if (role === 'admin') return;
    const course = container.repos.courses.findById(courseId);
    if (!course) throw new NotFoundError('Course not found');
    if (course.instructorId === userId) return;
    const batches = container.repos.batches.list({
      page: 1,
      limit: 50,
      courseId,
      teacherId: userId,
    }).data;
    if (batches.length > 0) return;
    throw new ForbiddenError('You can only manage your own assigned courses');
  }

  // Batches
  router.get('/batches', optionalAuth(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ courseId: z.string().optional() })
        .parse(req.query);
      const teacherId = req.user?.role === 'teacher' ? req.user.sub : undefined;
      res.json(
        container.repos.batches.list({
          ...q,
          courseId: q.courseId,
          teacherId,
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/batches',
    authenticate(container),
    requireRole('admin'),
    validateBody(batchCreateSchema),
    (req, res) => {
      const course = container.repos.courses.findById(req.body.courseId);
      if (!course) throw new NotFoundError('Course not found');
      const created = container.repos.batches.create({
        id: crypto.randomUUID(),
        ...req.body,
        teacherId: req.body.teacherId ?? course.instructorId ?? null,
        endDate: req.body.endDate ?? null,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/batches/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(batchCreateSchema.partial()),
    (req, res) => {
      const updated = container.repos.batches.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Batch not found');
      res.json({ data: updated });
    }
  );

  router.delete('/batches/:id', authenticate(container), requireRole('admin'), (req, res) => {
    if (!container.repos.batches.delete(String(req.params.id))) {
      throw new NotFoundError('Batch not found');
    }
    res.status(204).send();
  });

  // Sessions
  router.get('/sessions', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          courseId: z.string().optional(),
          batchId: z.string().optional(),
        })
        .parse(req.query);

      const filter =
        req.user!.role === 'admin'
          ? q
          : req.user!.role === 'teacher'
            ? { ...q, teacherId: req.user!.sub }
            : { ...q, studentId: req.user!.sub };

      res.json(container.repos.sessions.list(filter));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/sessions',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(sessionCreateSchema),
    (req, res) => {
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, req.body.courseId);
      if (req.body.batchId) {
        const batch = container.repos.batches.findById(req.body.batchId);
        if (!batch || batch.courseId !== req.body.courseId) {
          throw new BadRequestError('Batch does not belong to the specified course');
        }
      }
      const created = container.repos.sessions.create({
        id: crypto.randomUUID(),
        batchId: req.body.batchId ?? null,
        courseId: req.body.courseId,
        teacherId: req.body.teacherId ?? (req.user!.role === 'teacher' ? req.user!.sub : null),
        studentId: req.body.studentId ?? null,
        title: req.body.title,
        sessionDate: req.body.sessionDate,
        durationMinutes: req.body.durationMinutes,
        meetingUrl: req.body.meetingUrl ?? null,
        notes: req.body.notes ?? null,
        status: req.body.status ?? 'scheduled',
      });
      res.status(201).json({ data: created });
    }
  );

  router.delete(
    '/sessions/:id',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const session = container.repos.sessions.findById(String(req.params.id));
      if (!session) throw new NotFoundError('Session not found');
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, session.courseId);
      container.repos.sessions.delete(session.id);
      res.status(204).send();
    }
  );

  // Enrollments
  router.get(
    '/enrollments/export',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const { data } = container.repos.enrollments.list({ page: 1, limit: 100 });
      const csv = toCsv(
        [
          'ID',
          'Student',
          'Email',
          'Course',
          'Batch',
          'Status',
          'Payment',
          'Progress %',
          'Created At',
        ],
        data.map((e) => [
          e.id,
          e.studentName,
          e.studentEmail,
          e.courseTitle,
          e.batchName ?? 'Unassigned',
          e.status,
          e.paymentStatus,
          e.progressPercent,
          e.createdAt,
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="enrollments.csv"');
      res.send(csv);
    }
  );

  router.get('/enrollments', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          courseId: z.string().optional(),
          status: z.string().optional(),
        })
        .parse(req.query);

      if (req.user!.role === 'student') {
        res.json(
          container.repos.enrollments.list({
            ...q,
            userId: req.user!.sub,
          })
        );
        return;
      }

      if (req.user!.role === 'teacher') {
        res.json(
          container.repos.enrollments.list({
            ...q,
            teacherId: req.user!.sub,
          })
        );
        return;
      }

      res.json(container.repos.enrollments.list(q));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/enrollments',
    authenticate(container),
    requireRole('student', 'admin'),
    validateBody(
      enrollmentCreateSchema.extend({
        userId: z.string().optional(),
        status: z.enum(['pending', 'approved']).optional(),
      })
    ),
    async (req, res, next) => {
      try {
        const course = container.repos.courses.findById(req.body.courseId);
        if (!course) throw new NotFoundError('Course not found');

        const targetUserId =
          req.user!.role === 'admin' && req.body.userId ? req.body.userId : req.user!.sub;
        const targetUser = container.repos.users.findById(targetUserId);
        if (!targetUser) throw new NotFoundError('Target learner account not found');

        const existing = container.repos.enrollments.findByUserAndCourse(
          targetUser.id,
          course.id
        );
        if (existing) {
          throw new ConflictError('Already enrolled or pending enrollment for this course');
        }

        if (req.body.batchId) {
          const batch = container.repos.batches.findById(req.body.batchId);
          if (!batch || batch.courseId !== course.id) {
            throw new BadRequestError('Selected batch does not belong to this course');
          }
        }

        const enrollmentId = crypto.randomUUID();
        const paymentIntent = await container.services.payment.createPaymentIntent(
          enrollmentId,
          course.priceInr
        );

        const initialStatus =
          req.user!.role === 'admin' && req.body.status === 'approved'
            ? 'approved'
            : 'pending';

        const created = container.repos.enrollments.create({
          id: enrollmentId,
          userId: targetUser.id,
          courseId: course.id,
          batchId: req.body.batchId ?? null,
          applicantName: req.body.applicantName ?? targetUser.name,
          applicantEmail: req.body.applicantEmail ?? targetUser.email,
          status: initialStatus,
          paymentStatus: paymentIntent.status,
        });

        container.repos.notifications.create({
          id: crypto.randomUUID(),
          userId: targetUser.id,
          title:
            initialStatus === 'approved'
              ? 'Enrollment Confirmed'
              : 'Enrollment Request Submitted',
          body:
            initialStatus === 'approved'
              ? `You are enrolled in ${course.title}.`
              : `Your enrollment request for ${course.title} is pending review.`,
          link: '/student',
        });

        res.status(201).json({ data: created });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/enrollments/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(enrollmentUpdateSchema),
    async (req, res, next) => {
      try {
        const existing = container.repos.enrollments.findById(String(req.params.id));
        if (!existing) throw new NotFoundError('Enrollment not found');

        if (req.body.paymentStatus) {
          await container.services.payment.markManualStatus(
            existing.id,
            req.body.paymentStatus
          );
        }

        const updated = container.repos.enrollments.update(existing.id, req.body);

        if (req.body.status && req.body.status !== existing.status) {
          container.repos.notifications.create({
            id: crypto.randomUUID(),
            userId: existing.userId,
            title: `Enrollment ${req.body.status}`,
            body: `Your enrollment for "${existing.courseTitle}" is now ${req.body.status}.`,
            link: '/student',
          });
        }

        container.repos.auditLogs.log({
          id: crypto.randomUUID(),
          actorId: req.user!.sub,
          action: 'ENROLLMENT_UPDATED',
          entityType: 'enrollment',
          entityId: existing.id,
          metadata: req.body,
          ipAddress: req.ip,
        });

        res.json({ data: updated });
      } catch (err) {
        next(err);
      }
    }
  );

  // Attendance
  router.get(
    '/attendance/session/:sessionId',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const session = container.repos.sessions.findById(String(req.params.sessionId));
      if (!session) throw new NotFoundError('Session not found');
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, session.courseId);
      res.json({ data: container.repos.attendance.listBySession(session.id) });
    }
  );

  router.get('/attendance/me', authenticate(container), (req, res) => {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    res.json({
      data: container.repos.attendance.listByStudent(req.user!.sub, courseId),
    });
  });

  router.post(
    '/attendance/mark',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(attendanceMarkSchema),
    (req, res) => {
      const session = container.repos.sessions.findById(req.body.sessionId);
      if (!session) throw new NotFoundError('Session not found');
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, session.courseId);

      const records = req.body.records.map(
        (r: { studentId: string; status: 'present' | 'absent' | 'late' | 'excused' }) => ({
          id: crypto.randomUUID(),
          studentId: r.studentId,
          status: r.status,
        })
      );

      const saved = container.repos.attendance.upsertMany(session.id, records, req.user!.sub);
      res.json({ data: saved });
    }
  );

  // Assignments & Submissions
  router.get('/assignments', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ courseId: z.string().optional() })
        .parse(req.query);
      const filter =
        req.user!.role === 'admin'
          ? q
          : req.user!.role === 'teacher'
            ? { ...q, teacherId: req.user!.sub }
            : { ...q, studentId: req.user!.sub };
      res.json(container.repos.assignments.list(filter));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/assignments',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(assignmentCreateSchema),
    (req, res) => {
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, req.body.courseId);
      const created = container.repos.assignments.create({
        id: crypto.randomUUID(),
        courseId: req.body.courseId,
        batchId: req.body.batchId ?? null,
        teacherId: req.user!.sub,
        title: req.body.title,
        description: req.body.description,
        dueDate: req.body.dueDate,
        maxPoints: req.body.maxPoints,
      });
      res.status(201).json({ data: created });
    }
  );

  router.delete(
    '/assignments/:id',
    authenticate(container),
    requireRole('admin', 'teacher'),
    (req, res) => {
      const assignment = container.repos.assignments.findById(String(req.params.id));
      if (!assignment) throw new NotFoundError('Assignment not found');
      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, assignment.courseId);
      container.repos.assignments.delete(assignment.id);
      res.status(204).send();
    }
  );

  router.get('/submissions', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          assignmentId: z.string().optional(),
          status: z.enum(['submitted', 'graded']).optional(),
        })
        .parse(req.query);

      const filter =
        req.user!.role === 'admin'
          ? q
          : req.user!.role === 'teacher'
            ? { ...q, teacherId: req.user!.sub }
            : { ...q, studentId: req.user!.sub };

      res.json(container.repos.submissions.list(filter));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/assignments/:id/submissions',
    authenticate(container),
    requireRole('student'),
    validateBody(submissionCreateSchema),
    (req, res) => {
      const assignment = container.repos.assignments.findById(String(req.params.id));
      if (!assignment) throw new NotFoundError('Assignment not found');

      if (
        !container.repos.enrollments.isUserEnrolledInCourse(req.user!.sub, assignment.courseId)
      ) {
        throw new ForbiddenError('You must be approved in this course to submit work');
      }

      const saved = container.repos.submissions.upsertSubmission({
        id: crypto.randomUUID(),
        assignmentId: assignment.id,
        studentId: req.user!.sub,
        contentText: req.body.contentText,
        fileId: req.body.fileId ?? null,
      });

      res.status(201).json({ data: saved });
    }
  );

  router.patch(
    '/submissions/:id/grade',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(submissionGradeSchema),
    (req, res) => {
      const sub = container.repos.submissions.findById(String(req.params.id));
      if (!sub) throw new NotFoundError('Submission not found');
      const assignment = container.repos.assignments.findById(sub.assignmentId);
      if (!assignment) throw new NotFoundError('Assignment not found');

      assertTeacherOwnsCourseOrAdmin(req.user!.sub, req.user!.role, assignment.courseId);

      if (req.body.score > assignment.maxPoints) {
        throw new BadRequestError(`Score cannot exceed max points (${assignment.maxPoints})`);
      }

      const graded = container.repos.submissions.grade(sub.id, {
        score: req.body.score,
        feedback: req.body.feedback,
        gradedBy: req.user!.sub,
      });

      container.repos.notifications.create({
        id: crypto.randomUUID(),
        userId: sub.studentId,
        title: 'Assignment Graded',
        body: `Your submission for "${assignment.title}" received ${req.body.score}/${assignment.maxPoints}.`,
        link: '/student',
      });

      res.json({ data: graded });
    }
  );

  return router;
}
