import crypto from 'node:crypto';
import fs from 'node:fs';
import { Router } from 'express';
import { z } from 'zod';
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  announcementCreateSchema,
  contactCreateSchema,
  contactUpdateSchema,
  counselingCreateSchema,
  counselingUpdateSchema,
  paginationQuerySchema,
  resourceCreateSchema,
  resourceRequestCreateSchema,
  userRoleSchema,
} from '../../shared/schemas';
import type { AppContainer } from '../container';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { uploadMiddleware } from '../middleware/upload';
import { validateBody } from '../middleware/validate';
import { getInitials, hashPassword, toCsv } from '../utils/crypto';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';

export function createEngagementRouter(container: AppContainer): Router {
  const router = Router();

  // Counseling
  router.get(
    '/counseling/export',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const { data } = container.repos.counseling.list({ page: 1, limit: 100 });
      const csv = toCsv(
        ['ID', 'Name', 'Phone', 'Email', 'Track', 'Preferred Slot', 'Counselor', 'Status', 'Created At'],
        data.map((c) => [
          c.id,
          c.fullName,
          c.phone,
          c.email ?? '',
          c.track,
          c.preferredSlot,
          c.counselorName ?? 'Unassigned',
          c.status,
          c.createdAt,
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="counseling.csv"');
      res.send(csv);
    }
  );

  router.get('/counseling', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ status: z.string().optional() })
        .parse(req.query);
      if (req.user!.role === 'student') {
        res.json(container.repos.counseling.list({ ...q, studentId: req.user!.sub }));
        return;
      }
      if (req.user!.role === 'teacher') {
        res.json(container.repos.counseling.list({ ...q, counselorId: req.user!.sub }));
        return;
      }
      res.json(container.repos.counseling.list(q));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/counseling',
    optionalAuth(container),
    validateBody(counselingCreateSchema),
    (req, res) => {
      const created = container.repos.counseling.create({
        id: crypto.randomUUID(),
        studentId: req.user?.sub ?? null,
        fullName: req.body.fullName,
        phone: req.body.phone,
        email: req.body.email ?? req.user?.email ?? null,
        track: req.body.track,
        topic: req.body.topic ?? null,
        preferredSlot: req.body.preferredSlot,
      });

      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/counseling/:id',
    authenticate(container),
    validateBody(counselingUpdateSchema),
    (req, res) => {
      const existing = container.repos.counseling.findById(String(req.params.id));
      if (!existing) throw new NotFoundError('Counseling request not found');

      if (req.user!.role === 'student') {
        if (existing.studentId !== req.user!.sub) {
          throw new ForbiddenError('You can only update your own counseling requests');
        }
        const allowedStatus =
          req.body.status === 'cancelled' || req.body.status === undefined;
        if (!allowedStatus || req.body.counselorId !== undefined) {
          throw new ForbiddenError('Students may only cancel or reschedule their slot');
        }
        const updated = container.repos.counseling.update(existing.id, {
          ...(req.body.preferredSlot ? { preferredSlot: req.body.preferredSlot } : {}),
          ...(req.body.status === 'cancelled' ? { status: 'cancelled' } : {}),
        });
        res.json({ data: updated });
        return;
      }

      if (req.user!.role === 'teacher') {
        if (existing.counselorId !== req.user!.sub) {
          throw new ForbiddenError('You can only manage counseling requests assigned to you');
        }
        const updated = container.repos.counseling.update(existing.id, {
          status: req.body.status,
          preferredSlot: req.body.preferredSlot,
          notes: req.body.notes,
        });
        res.json({ data: updated });
        return;
      }

      const updated = container.repos.counseling.update(existing.id, req.body);
      res.json({ data: updated });
    }
  );

  // Resources & Resource Requests
  router.get('/resources', optionalAuth(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({
          category: z.string().optional(),
          format: z.string().optional(),
          visibility: z.enum(['public', 'enrolled', 'all']).optional(),
        })
        .parse(req.query);

      const isStaff = req.user?.role === 'admin' || req.user?.role === 'teacher';
      const isStudent = req.user?.role === 'student';

      const result = container.repos.resources.list({
        ...q,
        visibility: isStaff ? q.visibility ?? 'all' : isStudent ? 'all' : 'public',
        includeEnrolledForUser: Boolean(isStaff || isStudent),
      });

      if (isStudent && req.user) {
        result.data = result.data.filter(
          (r) =>
            r.visibility === 'public' ||
            (r.courseId !== null &&
              container.repos.enrollments.isUserEnrolledInCourse(
                req.user!.sub,
                r.courseId
              ))
        );
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/resources/:id/download', optionalAuth(container), (req, res) => {
    const resource = container.repos.resources.findById(String(req.params.id));
    if (!resource) throw new NotFoundError('Resource not found');

    if (resource.visibility === 'enrolled') {
      if (!req.user) {
        throw new ForbiddenError('Sign in with an approved course enrollment to download');
      }
      const isStaff = req.user.role === 'admin' || req.user.role === 'teacher';
      const enrolled =
        resource.courseId !== null &&
        container.repos.enrollments.isUserEnrolledInCourse(
          req.user.sub,
          resource.courseId
        );
      if (!isStaff && !enrolled) {
        throw new ForbiddenError('Enroll in the linked course to access this resource');
      }
    }

    container.repos.resources.incrementDownloads(resource.id);

    if (resource.fileId) {
      const file = container.repos.files.findById(resource.fileId);
      if (file && container.services.storage.fileExists(file.storedName)) {
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${encodeURIComponent(file.originalName)}"`
        );
        fs.createReadStream(container.services.storage.getFilePath(file.storedName)).pipe(
          res
        );
        return;
      }
    }

    const body = [
      'D2 LEARNING ROOT ACADEMY - STUDY RESOURCE',
      `Title: ${resource.title}`,
      `Domain: ${resource.domain} | Format: ${resource.formatLabel}`,
      '',
      'Summary:',
      resource.summary,
      '',
      ...resource.previewSections.flatMap((s) => [s.heading, s.content, '']),
      resource.codeSnippet ? `Code Reference:\n${resource.codeSnippet}` : '',
    ].join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${resource.slug}.txt"`);
    res.send(body);
  });

  router.post(
    '/resources',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(resourceCreateSchema),
    (req, res) => {
      if (req.user!.role === 'teacher') {
        if (!req.body.courseId) {
          throw new ForbiddenError('Teachers must attach uploaded resources to one of their courses');
        }
        const course = container.repos.courses.findById(req.body.courseId);
        if (!course || course.instructorId !== req.user!.sub) {
          throw new ForbiddenError('You can only add resources to your own courses');
        }
      }
      const created = container.repos.resources.create({
        id: crypto.randomUUID(),
        ...req.body,
        courseId: req.body.courseId ?? null,
        fileId: req.body.fileId ?? null,
        codeSnippet: req.body.codeSnippet ?? null,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/resources/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(resourceCreateSchema.partial()),
    (req, res) => {
      const updated = container.repos.resources.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Resource not found');
      res.json({ data: updated });
    }
  );

  router.delete(
    '/resources/:id',
    authenticate(container),
    requireRole('admin'),
    (req, res) => {
      if (!container.repos.resources.delete(String(req.params.id))) {
        throw new NotFoundError('Resource not found');
      }
      res.status(204).send();
    }
  );

  // Resource requests
  router.get('/resource-requests', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ status: z.string().optional() })
        .parse(req.query);
      if (req.user!.role === 'admin') {
        res.json(container.repos.resourceRequests.list(q));
      } else {
        res.json(container.repos.resourceRequests.list({ ...q, userId: req.user!.sub }));
      }
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/resource-requests',
    optionalAuth(container),
    validateBody(resourceRequestCreateSchema),
    (req, res) => {
      const created = container.repos.resourceRequests.create({
        id: crypto.randomUUID(),
        userId: req.user?.sub ?? null,
        requesterName: req.body.requesterName ?? req.user?.name ?? null,
        requesterEmail: req.body.requesterEmail ?? req.user?.email ?? null,
        topic: req.body.topic,
        preferredFormat: req.body.preferredFormat,
        notes: req.body.notes ?? null,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/resource-requests/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(
      z.object({
        status: z.enum(['new', 'in_review', 'fulfilled', 'archived']),
        adminNotes: z.string().max(1000).nullable().optional(),
      })
    ),
    (req, res) => {
      const updated = container.repos.resourceRequests.updateStatus(
        String(req.params.id),
        req.body.status,
        req.body.adminNotes ?? null
      );
      if (!updated) throw new NotFoundError('Resource request not found');
      res.json({ data: updated });
    }
  );

  // Contact messages
  router.post('/contact', validateBody(contactCreateSchema), (req, res) => {
    const created = container.repos.contacts.create({
      id: crypto.randomUUID(),
      ...req.body,
    });
    res.status(201).json({ data: created });
  });

  router.get(
    '/contact',
    authenticate(container),
    requireRole('admin'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema
          .extend({ status: z.string().optional() })
          .parse(req.query);
        res.json(container.repos.contacts.list(q));
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/contact/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(contactUpdateSchema),
    (req, res) => {
      const updated = container.repos.contacts.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Contact message not found');
      res.json({ data: updated });
    }
  );

  // Announcements & Notifications
  router.get('/announcements', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema.parse(req.query);
      const enrolledCourses =
        req.user!.role === 'student'
          ? container.repos.enrollments
              .list({ page: 1, limit: 100, userId: req.user!.sub })
              .data.filter((e) => e.status === 'approved' || e.status === 'completed')
              .map((e) => e.courseId)
          : req.user!.role === 'teacher'
          ? container.repos.courses
              .list({ page: 1, limit: 100, instructorId: req.user!.sub, status: 'all' })
              .data.map((c) => c.id)
          : undefined;

      res.json(
        container.repos.announcements.list({
          ...q,
          role: req.user!.role,
          courseIds: enrolledCourses,
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/announcements',
    authenticate(container),
    requireRole('admin', 'teacher'),
    validateBody(announcementCreateSchema),
    (req, res) => {
      if (req.user!.role === 'teacher') {
        if (!req.body.courseId) {
          throw new ForbiddenError('Teachers may only post announcements to their assigned courses');
        }
        const course = container.repos.courses.findById(req.body.courseId);
        if (!course || course.instructorId !== req.user!.sub) {
          throw new ForbiddenError('You can only post announcements to your own courses');
        }
      }

      const created = container.repos.announcements.create({
        id: crypto.randomUUID(),
        authorId: req.user!.sub,
        ...req.body,
        courseId: req.body.courseId ?? null,
      });

      res.status(201).json({ data: created });
    }
  );

  router.delete(
    '/announcements/:id',
    authenticate(container),
    requireRole('admin'),
    (req, res) => {
      if (!container.repos.announcements.delete(String(req.params.id))) {
        throw new NotFoundError('Announcement not found');
      }
      res.status(204).send();
    }
  );

  router.get('/notifications', authenticate(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema.parse(req.query);
      res.json(container.repos.notifications.listForUser(req.user!.sub, q));
    } catch (err) {
      next(err);
    }
  });

  router.patch('/notifications/:id/read', authenticate(container), (req, res) => {
    const ok = container.repos.notifications.markRead(
      String(req.params.id),
      req.user!.sub
    );
    if (!ok) throw new NotFoundError('Notification not found');
    res.json({ ok: true });
  });

  router.post('/notifications/read-all', authenticate(container), (req, res) => {
    container.repos.notifications.markAllRead(req.user!.sub);
    res.json({ ok: true });
  });

  // File Uploads & Authenticated Downloads
  router.post(
    '/files',
    authenticate(container),
    uploadMiddleware.single('file'),
    async (req, res, next) => {
      try {
        if (!req.file) {
          throw new BadRequestError('No file provided');
        }
        const visibility =
          req.body.visibility === 'public' &&
          (req.user!.role === 'admin' || req.user!.role === 'teacher')
            ? 'public'
            : 'enrolled';
        const courseId =
          typeof req.body.courseId === 'string' && req.body.courseId
            ? req.body.courseId
            : null;

        const stored = await container.services.storage.saveFile({
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          buffer: req.file.buffer,
        });

        const record = container.repos.files.create({
          id: crypto.randomUUID(),
          originalName: req.file.originalname,
          storedName: stored.storedName,
          mimeType: req.file.mimetype,
          sizeBytes: stored.sizeBytes,
          visibility,
          courseId,
          uploadedBy: req.user!.sub,
        });

        res.status(201).json({ data: record });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/files/:id', optionalAuth(container), (req, res) => {
    const file = container.repos.files.findById(String(req.params.id));
    if (!file) throw new NotFoundError('File not found');

    if (file.visibility !== 'public') {
      if (!req.user) {
        throw new ForbiddenError('Authentication required to download this file');
      }
      const isStaffOrOwner =
        req.user.role === 'admin' ||
        req.user.role === 'teacher' ||
        file.uploadedBy === req.user.sub;
      const isEnrolled =
        file.courseId !== null &&
        container.repos.enrollments.isUserEnrolledInCourse(
          req.user.sub,
          file.courseId
        );
      if (!isStaffOrOwner && !isEnrolled) {
        throw new ForbiddenError('You do not have access to this file');
      }
    }

    if (!container.services.storage.fileExists(file.storedName)) {
      throw new NotFoundError('Stored file missing on disk');
    }

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(file.originalName)}"`
    );
    fs.createReadStream(container.services.storage.getFilePath(file.storedName)).pipe(
      res
    );
  });

  // Admin Users Management & CSV Export
  router.get(
    '/users/export',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const { data } = container.repos.users.list({ page: 1, limit: 100 });
      const csv = toCsv(
        ['ID', 'Name', 'Email', 'Role', 'Phone', 'Track', 'Active', 'Created At'],
        data.map((u) => [
          u.id,
          u.name,
          u.email,
          u.role,
          u.phone ?? '',
          u.track ?? '',
          u.isActive ? 'Yes' : 'No',
          u.createdAt,
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="users.csv"');
      res.send(csv);
    }
  );

  router.get(
    '/users',
    authenticate(container),
    requireRole('admin'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema
          .extend({
            role: userRoleSchema.optional(),
            isActive: z.enum(['true', 'false']).optional(),
          })
          .parse(req.query);
        res.json(
          container.repos.users.list({
            ...q,
            isActive: q.isActive === undefined ? undefined : q.isActive === 'true',
          })
        );
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/users',
    authenticate(container),
    requireRole('admin'),
    validateBody(adminCreateUserSchema),
    async (req, res, next) => {
      try {
        if (container.repos.users.findByEmail(req.body.email)) {
          throw new ConflictError('A user with this email already exists');
        }
        const passwordHash = await hashPassword(req.body.password);
        const created = container.repos.users.create({
          id: crypto.randomUUID(),
          name: req.body.name,
          email: req.body.email,
          passwordHash,
          role: req.body.role,
          phone: req.body.phone ?? null,
          track: req.body.track ?? null,
          bio: req.body.bio ?? null,
          avatarInitials: getInitials(req.body.name),
          emailVerified: true,
        });

        container.repos.auditLogs.log({
          id: crypto.randomUUID(),
          actorId: req.user!.sub,
          action: 'USER_CREATED_BY_ADMIN',
          entityType: 'user',
          entityId: created.id,
          metadata: { role: created.role, email: created.email },
          ipAddress: req.ip,
        });

        res.status(201).json({ data: created });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/users/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(adminUpdateUserSchema),
    (req, res) => {
      const id = String(req.params.id);
      const existing = container.repos.users.findById(id);
      if (!existing) throw new NotFoundError('User not found');

      if (id === req.user!.sub && req.body.isActive === false) {
        throw new BadRequestError('You cannot deactivate your own admin account');
      }

      const updated = container.repos.users.update(id, {
        ...req.body,
        ...(req.body.name ? { avatarInitials: getInitials(req.body.name) } : {}),
      });

      if (req.body.role && req.body.role !== existing.role) {
        container.repos.auditLogs.log({
          id: crypto.randomUUID(),
          actorId: req.user!.sub,
          action: 'USER_ROLE_CHANGED',
          entityType: 'user',
          entityId: id,
          metadata: { from: existing.role, to: req.body.role },
          ipAddress: req.ip,
        });
      }

      res.json({ data: updated });
    }
  );

  router.post(
    '/users/:id/reset-password',
    authenticate(container),
    requireRole('admin'),
    validateBody(z.object({ newPassword: z.string().min(8).max(100) })),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = container.repos.users.findById(id);
        if (!existing) throw new NotFoundError('User not found');

        const passwordHash = await hashPassword(req.body.newPassword);
        container.repos.users.update(id, {
          passwordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        });
        container.repos.refreshTokens.revokeAllForUser(id);

        container.repos.auditLogs.log({
          id: crypto.randomUUID(),
          actorId: req.user!.sub,
          action: 'ADMIN_RESET_PASSWORD',
          entityType: 'user',
          entityId: id,
          ipAddress: req.ip,
        });

        res.json({ message: 'User password reset successfully' });
      } catch (err) {
        next(err);
      }
    }
  );

  // Role Dashboard Stats & Audit Logs
  router.get(
    '/admin/stats',
    authenticate(container),
    requireRole('admin'),
    (_req, res) => {
      const roleCounts = container.repos.users.countByRole();
      const enrollmentsByStatus = container.repos.enrollments.countByStatus();
      const pendingEnrollments =
        enrollmentsByStatus.find((s) => s.status === 'pending')?.count ?? 0;

      res.json({
        data: {
          students: roleCounts.student,
          teachers: roleCounts.teacher,
          activeCourses: container.repos.courses.countActive(),
          pendingEnrollments,
          openCounseling: container.repos.counseling.countOpen(),
          unreadMessages: container.repos.contacts.countUnread(),
          enrollmentsByStatus,
          coursesByCategory: container.repos.courses.countByCategory(),
          recentAudit: container.repos.auditLogs.list({ page: 1, limit: 10 }).data,
        },
      });
    }
  );

  router.get(
    '/admin/audit-logs',
    authenticate(container),
    requireRole('admin'),
    (req, res, next) => {
      try {
        const q = paginationQuerySchema
          .extend({ actorId: z.string().optional(), action: z.string().optional() })
          .parse(req.query);
        res.json(container.repos.auditLogs.list(q));
      } catch (err) {
        next(err);
      }
    }
  );

  router.get(
    '/teacher/stats',
    authenticate(container),
    requireRole('teacher', 'admin'),
    (req, res) => {
      const courses = container.repos.courses.list({
        page: 1,
        limit: 50,
        instructorId: req.user!.sub,
        status: 'all',
      }).data;
      const sessions = container.repos.sessions.list({
        page: 1,
        limit: 20,
        teacherId: req.user!.sub,
      }).data;
      const pendingSubmissions = container.repos.submissions.list({
        page: 1,
        limit: 50,
        teacherId: req.user!.sub,
        status: 'submitted',
      }).meta.total;
      const assignedCounseling = container.repos.counseling.list({
        page: 1,
        limit: 20,
        counselorId: req.user!.sub,
      }).meta.total;

      res.json({
        data: {
          coursesCount: courses.length,
          upcomingSessionsCount: sessions.length,
          pendingSubmissions,
          assignedCounseling,
        },
      });
    }
  );

  router.get(
    '/student/stats',
    authenticate(container),
    requireRole('student'),
    (req, res) => {
      const enrollments = container.repos.enrollments.list({
        page: 1,
        limit: 50,
        userId: req.user!.sub,
      }).data;
      const sessions = container.repos.sessions.list({
        page: 1,
        limit: 20,
        studentId: req.user!.sub,
      }).data;
      const assignments = container.repos.assignments.list({
        page: 1,
        limit: 20,
        studentId: req.user!.sub,
      }).data;
      const counseling = container.repos.counseling.list({
        page: 1,
        limit: 20,
        studentId: req.user!.sub,
      }).data;

      res.json({
        data: {
          enrolledCount: enrollments.filter((e) => e.status === 'approved' || e.status === 'completed').length,
          pendingEnrollments: enrollments.filter((e) => e.status === 'pending').length,
          upcomingSessions: sessions.length,
          assignmentsCount: assignments.length,
          counselingCount: counseling.length,
        },
      });
    }
  );

  return router;
}
