import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import {
  courseAudienceSchema,
  courseCreateSchema,
  courseUpdateSchema,
  faqUpsertSchema,
  mentorCreateSchema,
  paginationQuerySchema,
  programCreateSchema,
  siteSettingsUpdateSchema,
} from '../../shared/schemas';
import type { AppContainer } from '../container';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { getInitials } from '../utils/crypto';
import { ConflictError, NotFoundError } from '../utils/errors';

const courseListQuerySchema = paginationQuerySchema.extend({
  category: z.string().optional(),
  level: z.string().optional(),
  durationBucket: z.string().optional(),
  audience: z.union([courseAudienceSchema, z.literal('all')]).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  status: z.enum(['draft', 'published', 'all']).optional(),
  instructorId: z.string().optional(),
});

export function createCatalogRouter(container: AppContainer): Router {
  const router = Router();

  // Courses
  router.get('/courses', optionalAuth(container), (req, res, next) => {
    try {
      const q = courseListQuerySchema.parse(req.query);
      const isAdmin = req.user?.role === 'admin';
      const isOwnTeacher = req.user?.role === 'teacher' && q.instructorId === req.user.sub;

      const statusFilter = isAdmin || isOwnTeacher ? (q.status ?? 'all') : 'published';

      const result = container.repos.courses.list({
        page: q.page,
        limit: q.limit,
        search: q.search,
        sort: q.sort,
        order: q.order,
        category: q.category,
        level: q.level,
        durationBucket: q.durationBucket,
        audience: q.audience,
        minRating: q.minRating,
        instructorId: q.instructorId,
        status: statusFilter,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/courses/:slug', optionalAuth(container), (req, res) => {
    const course =
      container.repos.courses.findBySlug(String(req.params.slug)) ??
      container.repos.courses.findById(String(req.params.slug));
    if (!course) {
      throw new NotFoundError('Course not found');
    }
    const canSeeDraft =
      req.user?.role === 'admin' ||
      (req.user?.role === 'teacher' && course.instructorId === req.user.sub);
    if (course.status !== 'published' && !canSeeDraft) {
      throw new NotFoundError('Course not found');
    }
    const batches = container.repos.batches.list({
      page: 1,
      limit: 50,
      courseId: course.id,
    }).data;
    res.json({ data: course, batches });
  });

  router.post(
    '/courses',
    authenticate(container),
    requireRole('admin'),
    validateBody(courseCreateSchema),
    (req, res) => {
      if (container.repos.courses.findBySlug(req.body.slug)) {
        throw new ConflictError('A course with this slug already exists');
      }
      const created = container.repos.courses.create({
        id: crypto.randomUUID(),
        slug: req.body.slug,
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        level: req.body.level,
        instructorId: req.body.instructorId ?? null,
        instructorName: req.body.instructorName,
        instructorInitials: getInitials(req.body.instructorName),
        instructorRole: req.body.instructorRole,
        durationLabel: req.body.durationLabel,
        durationBucket: req.body.durationBucket,
        lessonsLabel: req.body.lessonsLabel,
        originalPriceInr: req.body.originalPriceInr ?? null,
        priceInr: req.body.isFree ? 0 : req.body.priceInr,
        isFree: Boolean(req.body.isFree || req.body.priceInr === 0),
        isNew: Boolean(req.body.isNew),
        rating: 4.9,
        reviewCount: 'New',
        popularityRank: 50,
        imageUrl: req.body.imageUrl,
        syllabus: req.body.syllabus,
        outcomes: req.body.outcomes,
        levelCode: req.body.levelCode,
        audience: req.body.audience,
        targetAudience: req.body.targetAudience,
        weeklySchedule: req.body.weeklySchedule,
        formatLabel: req.body.formatLabel,
        priceUnit: req.body.priceUnit,
        modulesCount: req.body.modulesCount,
        status: req.body.status,
      });

      container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId: req.user!.sub,
        action: 'COURSE_CREATED',
        entityType: 'course',
        entityId: created.id,
        metadata: { title: created.title, slug: created.slug },
        ipAddress: req.ip,
      });

      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/courses/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(courseUpdateSchema),
    (req, res) => {
      const existing = container.repos.courses.findById(String(req.params.id));
      if (!existing) throw new NotFoundError('Course not found');

      const patch = {
        ...req.body,
        ...(req.body.instructorName
          ? { instructorInitials: getInitials(req.body.instructorName) }
          : {}),
      };
      const updated = container.repos.courses.update(existing.id, patch);

      container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId: req.user!.sub,
        action: 'COURSE_UPDATED',
        entityType: 'course',
        entityId: existing.id,
        ipAddress: req.ip,
      });

      res.json({ data: updated });
    }
  );

  router.delete('/courses/:id', authenticate(container), requireRole('admin'), (req, res) => {
    const id = String(req.params.id);
    const deleted = container.repos.courses.delete(id);
    if (!deleted) throw new NotFoundError('Course not found');

    container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: req.user!.sub,
      action: 'COURSE_DELETED',
      entityType: 'course',
      entityId: id,
      ipAddress: req.ip,
    });

    res.status(204).send();
  });

  // Programs
  router.get('/programs', optionalAuth(container), (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ status: z.enum(['draft', 'published', 'all']).optional() })
        .parse(req.query);
      const status = req.user?.role === 'admin' ? (q.status ?? 'all') : 'published';
      res.json(container.repos.programs.list({ ...q, status }));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/programs',
    authenticate(container),
    requireRole('admin'),
    validateBody(programCreateSchema),
    (req, res) => {
      const created = container.repos.programs.create({
        id: crypto.randomUUID(),
        ...req.body,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/programs/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(programCreateSchema.partial()),
    (req, res) => {
      const updated = container.repos.programs.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('Program not found');
      res.json({ data: updated });
    }
  );

  router.delete('/programs/:id', authenticate(container), requireRole('admin'), (req, res) => {
    const ok = container.repos.programs.delete(String(req.params.id));
    if (!ok) throw new NotFoundError('Program not found');
    res.status(204).send();
  });

  // Mentors
  router.get('/mentors', (req, res, next) => {
    try {
      const q = paginationQuerySchema
        .extend({ featured: z.enum(['true', 'false']).optional() })
        .parse(req.query);
      res.json(
        container.repos.mentors.list({
          ...q,
          featured: q.featured === undefined ? undefined : q.featured === 'true',
        })
      );
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/mentors',
    authenticate(container),
    requireRole('admin'),
    validateBody(mentorCreateSchema),
    (req, res) => {
      const created = container.repos.mentors.create({
        id: crypto.randomUUID(),
        userId: req.body.userId ?? null,
        name: req.body.name,
        initials: getInitials(req.body.name),
        badge: req.body.badge,
        role: req.body.role,
        bio: req.body.bio,
        coreSkills: req.body.coreSkills,
        experienceYears: req.body.experienceYears,
        studentsMentored: req.body.studentsMentored,
        officeHours: req.body.officeHours,
        accentTone: req.body.accentTone,
        featured: req.body.featured,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/mentors/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(mentorCreateSchema.partial()),
    (req, res) => {
      const updated = container.repos.mentors.update(String(req.params.id), {
        ...req.body,
        ...(req.body.name ? { initials: getInitials(req.body.name) } : {}),
      });
      if (!updated) throw new NotFoundError('Mentor not found');
      res.json({ data: updated });
    }
  );

  router.delete('/mentors/:id', authenticate(container), requireRole('admin'), (req, res) => {
    const ok = container.repos.mentors.delete(String(req.params.id));
    if (!ok) throw new NotFoundError('Mentor not found');
    res.status(204).send();
  });

  // FAQs
  router.get('/faqs', optionalAuth(container), (req, res) => {
    const includeUnpublished = req.user?.role === 'admin';
    res.json({ data: container.repos.faqs.list(includeUnpublished) });
  });

  router.post(
    '/faqs',
    authenticate(container),
    requireRole('admin'),
    validateBody(faqUpsertSchema),
    (req, res) => {
      const created = container.repos.faqs.create({
        id: crypto.randomUUID(),
        ...req.body,
      });
      res.status(201).json({ data: created });
    }
  );

  router.patch(
    '/faqs/:id',
    authenticate(container),
    requireRole('admin'),
    validateBody(faqUpsertSchema.partial()),
    (req, res) => {
      const updated = container.repos.faqs.update(String(req.params.id), req.body);
      if (!updated) throw new NotFoundError('FAQ not found');
      res.json({ data: updated });
    }
  );

  router.delete('/faqs/:id', authenticate(container), requireRole('admin'), (req, res) => {
    if (!container.repos.faqs.delete(String(req.params.id))) {
      throw new NotFoundError('FAQ not found');
    }
    res.status(204).send();
  });

  // Site Settings
  router.get('/settings', (_req, res) => {
    res.json({ data: container.repos.settings.getSiteSettings() });
  });

  router.put(
    '/settings',
    authenticate(container),
    requireRole('admin'),
    validateBody(siteSettingsUpdateSchema),
    (req, res) => {
      const updated = container.repos.settings.updateSiteSettings(req.body);
      container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId: req.user!.sub,
        action: 'SETTINGS_UPDATED',
        entityType: 'site_settings',
        entityId: 'site',
        ipAddress: req.ip,
      });
      res.json({ data: updated });
    }
  );

  return router;
}
