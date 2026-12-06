import type Database from 'better-sqlite3';
import type {
  AnnouncementDTO,
  AuditLogDTO,
  ContactMessageDTO,
  CounselingRequestDTO,
  FaqDTO,
  FileDTO,
  NotificationDTO,
  PaginatedResponse,
  ResourceDTO,
  ResourcePreviewSection,
  ResourceRequestDTO,
  ResourceVisibility,
  SiteSettingsDTO,
  UserRole,
} from '../../../shared/types/domain';
import type {
  AnnouncementRepository,
  AuditLogRepository,
  ContactRepository,
  CounselingRepository,
  FaqRepository,
  FileRepository,
  ListQuery,
  NotificationRepository,
  ResourceRepository,
  ResourceRequestRepository,
  SettingsRepository,
} from '../interfaces';
import { buildPaginationMeta, buildWhereClause, safeJsonParse } from './helpers';

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
  academyName: 'D2 Learning Root Academy',
  tagline: 'Learn · Explore · Grow · Achieve',
  supportPhone: '+91 94860 92626',
  supportEmail: 'support@d2learning.in',
  campusAddress:
    'Address placeholder — contact us on WhatsApp (+91 94860 92626) for offline centre directions.',
  workingHoursWeekday: 'Mon–Fri · Flexible Morning & Evening Slots',
  workingHoursSaturday: 'Sat · Live Group & Workshop Batches',
  workingHoursSunday: 'Contact via WhatsApp for Weekend Inquiries',
  counselingSlots: [
    'Morning · 10:30 AM IST',
    'Afternoon · 4:30 PM IST',
    'Evening · 6:30 PM IST',
    'Saturday · 11:00 AM IST',
  ],
  highlights: [
    { label: 'Logical Thinking', value: 'Abacus & Vedic' },
    { label: 'Language Development', value: 'Phonics & Tamil/Hindi' },
    { label: 'Creative Learning', value: "Rubik's & Camps" },
    { label: 'Future Skills', value: 'Online & Offline' },
  ],
  nextCohortLabel: 'Admissions Open 2026–2027 · New batch started, join the ongoing session',
  whatsappNumber: '919486092626',
  enableParentPortal: true,
};

export class SqliteCounselingRepository implements CounselingRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): CounselingRequestDTO | null {
    const row = this.db
      .prepare(
        `SELECT cr.*, u.name AS counselor_name
         FROM counseling_requests cr
         LEFT JOIN users u ON u.id = cr.counselor_id
         WHERE cr.id = ?`
      )
      .get(id) as
      | {
          id: string;
          student_id: string | null;
          counselor_id: string | null;
          counselor_name: string | null;
          full_name: string;
          phone: string;
          email: string | null;
          track: string;
          topic: string | null;
          preferred_slot: string;
          status: CounselingRequestDTO['status'];
          notes: string | null;
          student_name: string | null;
          level_code: string | null;
          source: CounselingRequestDTO['source'] | null;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      studentId: row.student_id,
      counselorId: row.counselor_id,
      counselorName: row.counselor_name,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      track: row.track,
      topic: row.topic,
      preferredSlot: row.preferred_slot,
      status: row.status,
      notes: row.notes,
      studentName: row.student_name,
      levelCode: row.level_code ?? 'LEVEL_1',
      source: row.source ?? 'demo',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  list(
    filter: ListQuery & { studentId?: string; counselorId?: string; status?: string }
  ): PaginatedResponse<CounselingRequestDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.studentId) {
      conditions.push('cr.student_id = ?');
      params.push(filter.studentId);
    }
    if (filter.counselorId) {
      conditions.push('cr.counselor_id = ?');
      params.push(filter.counselorId);
    }
    if (filter.status && filter.status !== 'all') {
      conditions.push('cr.status = ?');
      params.push(filter.status);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(cr.full_name) LIKE ? OR lower(cr.track) LIKE ? OR lower(cr.phone) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM counseling_requests cr ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT cr.*, u.name AS counselor_name
         FROM counseling_requests cr
         LEFT JOIN users u ON u.id = cr.counselor_id
         ${whereSql}
         ORDER BY cr.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      student_id: string | null;
      counselor_id: string | null;
      counselor_name: string | null;
      full_name: string;
      phone: string;
      email: string | null;
      track: string;
      topic: string | null;
      preferred_slot: string;
      status: CounselingRequestDTO['status'];
      notes: string | null;
      student_name: string | null;
      level_code: string | null;
      source: CounselingRequestDTO['source'] | null;
      created_at: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        studentId: row.student_id,
        counselorId: row.counselor_id,
        counselorName: row.counselor_name,
        fullName: row.full_name,
        phone: row.phone,
        email: row.email,
        track: row.track,
        topic: row.topic,
        preferredSlot: row.preferred_slot,
        status: row.status,
        notes: row.notes,
        studentName: row.student_name,
        levelCode: row.level_code ?? 'LEVEL_1',
        source: row.source ?? 'demo',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    studentId: string | null;
    fullName: string;
    phone: string;
    email: string | null;
    track: string;
    topic: string | null;
    preferredSlot: string;
    studentName?: string | null;
    levelCode?: string;
    source?: CounselingRequestDTO['source'];
  }): CounselingRequestDTO {
    this.db
      .prepare(
        `INSERT INTO counseling_requests (id, student_id, full_name, phone, email, track, topic, preferred_slot, student_name, level_code, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.studentId,
        input.fullName,
        input.phone,
        input.email,
        input.track,
        input.topic,
        input.preferredSlot,
        input.studentName ?? null,
        input.levelCode ?? 'LEVEL_1',
        input.source ?? 'demo'
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create counseling request');
    return created;
  }

  update(
    id: string,
    patch: Partial<{
      counselorId: string | null;
      status: CounselingRequestDTO['status'];
      preferredSlot: string;
      notes: string | null;
    }>
  ): CounselingRequestDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE counseling_requests
         SET counselor_id = ?, status = ?, preferred_slot = ?, notes = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        patch.counselorId !== undefined ? patch.counselorId : existing.counselorId,
        patch.status ?? existing.status,
        patch.preferredSlot ?? existing.preferredSlot,
        patch.notes !== undefined ? patch.notes : existing.notes,
        id
      );
    return this.findById(id);
  }

  countOpen(): number {
    const row = this.db
      .prepare(
        "SELECT COUNT(*) AS cnt FROM counseling_requests WHERE status IN ('new', 'scheduled')"
      )
      .get() as { cnt: number };
    return row.cnt;
  }
}

interface ResourceRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  domain: string;
  category: ResourceDTO['category'];
  format: ResourceDTO['format'];
  format_label: string;
  visibility: ResourceVisibility;
  course_id: string | null;
  file_id: string | null;
  preview_sections_json: string;
  code_snippet: string | null;
  rating: number;
  downloads_count: number;
  accent_color: ResourceDTO['accentColor'];
  created_at: string;
  updated_at: string;
}

function mapResource(row: ResourceRow): ResourceDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    domain: row.domain,
    category: row.category,
    format: row.format,
    formatLabel: row.format_label,
    visibility: row.visibility,
    courseId: row.course_id,
    fileId: row.file_id,
    previewSections: safeJsonParse<ResourcePreviewSection[]>(row.preview_sections_json, []),
    codeSnippet: row.code_snippet,
    rating: row.rating,
    downloadsCount: row.downloads_count,
    accentColor: row.accent_color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteResourceRepository implements ResourceRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): ResourceDTO | null {
    const row = this.db.prepare('SELECT * FROM resources WHERE id = ?').get(id) as
      ResourceRow | undefined;
    return row ? mapResource(row) : null;
  }

  list(
    filter: ListQuery & {
      category?: string;
      format?: string;
      visibility?: 'public' | 'enrolled' | 'all';
      includeEnrolledForUser?: boolean;
    }
  ): PaginatedResponse<ResourceDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.visibility && filter.visibility !== 'all') {
      conditions.push('visibility = ?');
      params.push(filter.visibility);
    } else if (!filter.includeEnrolledForUser && filter.visibility !== 'all') {
      conditions.push("visibility = 'public'");
    }

    if (filter.category && filter.category !== 'All Resources') {
      conditions.push('category = ?');
      params.push(filter.category);
    }
    if (filter.format && filter.format !== 'All Formats') {
      conditions.push('format = ?');
      params.push(filter.format);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(title) LIKE ? OR lower(summary) LIKE ? OR lower(domain) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM resources ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    let orderClause = 'downloads_count DESC, created_at DESC';
    if (filter.sort === 'recent') orderClause = 'created_at DESC';
    else if (filter.sort === 'rating') orderClause = 'rating DESC, downloads_count DESC';

    const rows = this.db
      .prepare(`SELECT * FROM resources ${whereSql} ORDER BY ${orderClause} LIMIT ? OFFSET ?`)
      .all(...params, meta.limit, offset) as ResourceRow[];

    return { data: rows.map(mapResource), meta };
  }

  create(
    input: Omit<ResourceDTO, 'createdAt' | 'updatedAt' | 'downloadsCount' | 'rating'>
  ): ResourceDTO {
    this.db
      .prepare(
        `INSERT INTO resources (
          id, slug, title, summary, domain, category, format, format_label,
          visibility, course_id, file_id, preview_sections_json, code_snippet, accent_color
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.slug,
        input.title,
        input.summary,
        input.domain,
        input.category,
        input.format,
        input.formatLabel,
        input.visibility,
        input.courseId,
        input.fileId,
        JSON.stringify(input.previewSections),
        input.codeSnippet,
        input.accentColor
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create resource');
    return created;
  }

  update(
    id: string,
    patch: Partial<Omit<ResourceDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): ResourceDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    const merged: ResourceDTO = { ...existing, ...patch };
    this.db
      .prepare(
        `UPDATE resources SET
          slug = ?, title = ?, summary = ?, domain = ?, category = ?, format = ?,
          format_label = ?, visibility = ?, course_id = ?, file_id = ?,
          preview_sections_json = ?, code_snippet = ?, accent_color = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        merged.slug,
        merged.title,
        merged.summary,
        merged.domain,
        merged.category,
        merged.format,
        merged.formatLabel,
        merged.visibility,
        merged.courseId,
        merged.fileId,
        JSON.stringify(merged.previewSections),
        merged.codeSnippet,
        merged.accentColor,
        id
      );
    return this.findById(id);
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM resources WHERE id = ?').run(id).changes > 0;
  }

  incrementDownloads(id: string): void {
    this.db
      .prepare('UPDATE resources SET downloads_count = downloads_count + 1 WHERE id = ?')
      .run(id);
  }
}

export class SqliteResourceRequestRepository implements ResourceRequestRepository {
  constructor(private readonly db: Database.Database) {}

  list(
    filter: ListQuery & { userId?: string; status?: string }
  ): PaginatedResponse<ResourceRequestDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.userId) {
      conditions.push('user_id = ?');
      params.push(filter.userId);
    }
    if (filter.status && filter.status !== 'all') {
      conditions.push('status = ?');
      params.push(filter.status);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM resource_requests ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT * FROM resource_requests ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      user_id: string | null;
      requester_name: string | null;
      requester_email: string | null;
      topic: string;
      preferred_format: string;
      notes: string | null;
      status: ResourceRequestDTO['status'];
      admin_notes: string | null;
      created_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        requesterName: r.requester_name,
        requesterEmail: r.requester_email,
        topic: r.topic,
        preferredFormat: r.preferred_format,
        notes: r.notes,
        status: r.status,
        adminNotes: r.admin_notes,
        createdAt: r.created_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    userId: string | null;
    requesterName: string | null;
    requesterEmail: string | null;
    topic: string;
    preferredFormat: string;
    notes: string | null;
  }): ResourceRequestDTO {
    this.db
      .prepare(
        `INSERT INTO resource_requests (id, user_id, requester_name, requester_email, topic, preferred_format, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.userId,
        input.requesterName,
        input.requesterEmail,
        input.topic,
        input.preferredFormat,
        input.notes
      );
    const row = this.db
      .prepare('SELECT * FROM resource_requests WHERE id = ?')
      .get(input.id) as {
      id: string;
      user_id: string | null;
      requester_name: string | null;
      requester_email: string | null;
      topic: string;
      preferred_format: string;
      notes: string | null;
      status: ResourceRequestDTO['status'];
      admin_notes: string | null;
      created_at: string;
    };
    return {
      id: row.id,
      userId: row.user_id,
      requesterName: row.requester_name,
      requesterEmail: row.requester_email,
      topic: row.topic,
      preferredFormat: row.preferred_format,
      notes: row.notes,
      status: row.status,
      adminNotes: row.admin_notes,
      createdAt: row.created_at,
    };
  }

  updateStatus(
    id: string,
    status: ResourceRequestDTO['status'],
    adminNotes: string | null
  ): ResourceRequestDTO | null {
    const res = this.db
      .prepare('UPDATE resource_requests SET status = ?, admin_notes = ? WHERE id = ?')
      .run(status, adminNotes, id);
    if (res.changes === 0) return null;
    const row = this.db.prepare('SELECT * FROM resource_requests WHERE id = ?').get(id) as {
      id: string;
      user_id: string | null;
      requester_name: string | null;
      requester_email: string | null;
      topic: string;
      preferred_format: string;
      notes: string | null;
      status: ResourceRequestDTO['status'];
      admin_notes: string | null;
      created_at: string;
    };
    return {
      id: row.id,
      userId: row.user_id,
      requesterName: row.requester_name,
      requesterEmail: row.requester_email,
      topic: row.topic,
      preferredFormat: row.preferred_format,
      notes: row.notes,
      status: row.status,
      adminNotes: row.admin_notes,
      createdAt: row.created_at,
    };
  }
}

export class SqliteContactRepository implements ContactRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): ContactMessageDTO | null {
    const row = this.db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id) as
      | {
          id: string;
          full_name: string;
          email: string;
          phone: string;
          subject: string;
          message: string;
          whatsapp_consent: number;
          status: ContactMessageDTO['status'];
          reply_notes: string | null;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      subject: row.subject,
      message: row.message,
      whatsappConsent: row.whatsapp_consent === 1,
      status: row.status,
      replyNotes: row.reply_notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  list(filter: ListQuery & { status?: string }): PaginatedResponse<ContactMessageDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.status && filter.status !== 'all') {
      conditions.push('status = ?');
      params.push(filter.status);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(full_name) LIKE ? OR lower(email) LIKE ? OR lower(subject) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM contact_messages ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT * FROM contact_messages ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      full_name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      whatsapp_consent: number;
      status: ContactMessageDTO['status'];
      reply_notes: string | null;
      created_at: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        subject: row.subject,
        message: row.message,
        whatsappConsent: row.whatsapp_consent === 1,
        status: row.status,
        replyNotes: row.reply_notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    whatsappConsent: boolean;
  }): ContactMessageDTO {
    this.db
      .prepare(
        `INSERT INTO contact_messages (id, full_name, email, phone, subject, message, whatsapp_consent)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.fullName,
        input.email,
        input.phone,
        input.subject,
        input.message,
        input.whatsappConsent ? 1 : 0
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create contact message');
    return created;
  }

  update(
    id: string,
    patch: Partial<{ status: ContactMessageDTO['status']; replyNotes: string | null }>
  ): ContactMessageDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE contact_messages SET status = ?, reply_notes = ?, updated_at = datetime('now') WHERE id = ?`
      )
      .run(
        patch.status ?? existing.status,
        patch.replyNotes !== undefined ? patch.replyNotes : existing.replyNotes,
        id
      );
    return this.findById(id);
  }

  countUnread(): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS cnt FROM contact_messages WHERE status = 'unread'")
      .get() as { cnt: number };
    return row.cnt;
  }
}

export class SqliteAnnouncementRepository implements AnnouncementRepository {
  constructor(private readonly db: Database.Database) {}

  list(
    filter: ListQuery & { role?: UserRole; courseIds?: string[]; authorId?: string }
  ): PaginatedResponse<AnnouncementDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.role && filter.role !== 'admin') {
      const authorClause = filter.authorId ? ' OR a.author_id = ?' : '';
      if (filter.courseIds && filter.courseIds.length > 0) {
        const placeholders = filter.courseIds.map(() => '?').join(',');
        conditions.push(
          `(((a.target_role = 'all' OR a.target_role = ?) AND (a.course_id IS NULL OR a.course_id IN (${placeholders})))${authorClause})`
        );
        params.push(filter.role, ...filter.courseIds);
      } else {
        conditions.push(
          `(((a.target_role = 'all' OR a.target_role = ?) AND a.course_id IS NULL)${authorClause})`
        );
        params.push(filter.role);
      }
      if (filter.authorId) {
        params.push(filter.authorId);
      }
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM announcements a ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT a.*, u.name AS author_name, c.title AS course_title
         FROM announcements a
         JOIN users u ON u.id = a.author_id
         LEFT JOIN courses c ON c.id = a.course_id
         ${whereSql}
         ORDER BY a.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      author_id: string;
      author_name: string;
      title: string;
      body: string;
      target_role: AnnouncementDTO['targetRole'];
      course_id: string | null;
      course_title: string | null;
      created_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        id: r.id,
        authorId: r.author_id,
        authorName: r.author_name,
        title: r.title,
        body: r.body,
        targetRole: r.target_role,
        courseId: r.course_id,
        courseTitle: r.course_title,
        createdAt: r.created_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    authorId: string;
    title: string;
    body: string;
    targetRole: AnnouncementDTO['targetRole'];
    courseId: string | null;
  }): AnnouncementDTO {
    this.db
      .prepare(
        `INSERT INTO announcements (id, author_id, title, body, target_role, course_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.authorId,
        input.title,
        input.body,
        input.targetRole,
        input.courseId
      );

    const row = this.db
      .prepare(
        `SELECT a.*, u.name AS author_name, c.title AS course_title
         FROM announcements a
         JOIN users u ON u.id = a.author_id
         LEFT JOIN courses c ON c.id = a.course_id
         WHERE a.id = ?`
      )
      .get(input.id) as {
      id: string;
      author_id: string;
      author_name: string;
      title: string;
      body: string;
      target_role: AnnouncementDTO['targetRole'];
      course_id: string | null;
      course_title: string | null;
      created_at: string;
    };

    return {
      id: row.id,
      authorId: row.author_id,
      authorName: row.author_name,
      title: row.title,
      body: row.body,
      targetRole: row.target_role,
      courseId: row.course_id,
      courseTitle: row.course_title,
      createdAt: row.created_at,
    };
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM announcements WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteNotificationRepository implements NotificationRepository {
  constructor(private readonly db: Database.Database) {}

  listForUser(userId: string, query: ListQuery): PaginatedResponse<NotificationDTO> {
    const totalRow = this.db
      .prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ?')
      .get(userId) as { cnt: number };
    const meta = buildPaginationMeta(query.page, query.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
      )
      .all(userId, meta.limit, offset) as {
      id: string;
      user_id: string;
      title: string;
      body: string;
      link: string | null;
      is_read: number;
      created_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        title: r.title,
        body: r.body,
        link: r.link,
        isRead: r.is_read === 1,
        createdAt: r.created_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    userId: string;
    title: string;
    body: string;
    link?: string | null;
  }): NotificationDTO {
    this.db
      .prepare(
        'INSERT INTO notifications (id, user_id, title, body, link) VALUES (?, ?, ?, ?, ?)'
      )
      .run(input.id, input.userId, input.title, input.body, input.link ?? null);
    const row = this.db.prepare('SELECT * FROM notifications WHERE id = ?').get(input.id) as {
      id: string;
      user_id: string;
      title: string;
      body: string;
      link: string | null;
      is_read: number;
      created_at: string;
    };
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      body: row.body,
      link: row.link,
      isRead: row.is_read === 1,
      createdAt: row.created_at,
    };
  }

  markRead(id: string, userId: string): boolean {
    return (
      this.db
        .prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?')
        .run(id, userId).changes > 0
    );
  }

  markAllRead(userId: string): void {
    this.db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(userId);
  }
}

export class SqliteFileRepository implements FileRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): (FileDTO & { storedName: string }) | null {
    const row = this.db.prepare('SELECT * FROM files WHERE id = ?').get(id) as
      | {
          id: string;
          original_name: string;
          stored_name: string;
          mime_type: string;
          size_bytes: number;
          visibility: ResourceVisibility;
          course_id: string | null;
          uploaded_by: string | null;
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      originalName: row.original_name,
      storedName: row.stored_name,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      visibility: row.visibility,
      courseId: row.course_id,
      uploadedBy: row.uploaded_by,
      createdAt: row.created_at,
    };
  }

  create(input: Omit<FileDTO, 'createdAt'> & { storedName: string }): FileDTO {
    this.db
      .prepare(
        `INSERT INTO files (id, original_name, stored_name, mime_type, size_bytes, visibility, course_id, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.originalName,
        input.storedName,
        input.mimeType,
        input.sizeBytes,
        input.visibility,
        input.courseId,
        input.uploadedBy
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create file record');
    const { storedName: _omit, ...dto } = created;
    return dto;
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM files WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteFaqRepository implements FaqRepository {
  constructor(private readonly db: Database.Database) {}

  list(includeUnpublished = false): FaqDTO[] {
    const sql = includeUnpublished
      ? 'SELECT * FROM faqs ORDER BY sort_order ASC, created_at ASC'
      : 'SELECT * FROM faqs WHERE is_published = 1 ORDER BY sort_order ASC, created_at ASC';
    const rows = this.db.prepare(sql).all() as {
      id: string;
      question: string;
      answer: string;
      sort_order: number;
      is_published: number;
      created_at: string;
    }[];

    return rows.map((r) => ({
      id: r.id,
      question: r.question,
      answer: r.answer,
      sortOrder: r.sort_order,
      isPublished: r.is_published === 1,
      createdAt: r.created_at,
    }));
  }

  create(input: Omit<FaqDTO, 'createdAt'>): FaqDTO {
    this.db
      .prepare(
        'INSERT INTO faqs (id, question, answer, sort_order, is_published) VALUES (?, ?, ?, ?, ?)'
      )
      .run(input.id, input.question, input.answer, input.sortOrder, input.isPublished ? 1 : 0);
    const row = this.db.prepare('SELECT * FROM faqs WHERE id = ?').get(input.id) as {
      id: string;
      question: string;
      answer: string;
      sort_order: number;
      is_published: number;
      created_at: string;
    };
    return {
      id: row.id,
      question: row.question,
      answer: row.answer,
      sortOrder: row.sort_order,
      isPublished: row.is_published === 1,
      createdAt: row.created_at,
    };
  }

  update(id: string, patch: Partial<Omit<FaqDTO, 'id' | 'createdAt'>>): FaqDTO | null {
    const row = this.db.prepare('SELECT * FROM faqs WHERE id = ?').get(id) as
      | {
          id: string;
          question: string;
          answer: string;
          sort_order: number;
          is_published: number;
          created_at: string;
        }
      | undefined;
    if (!row) return null;

    this.db
      .prepare(
        'UPDATE faqs SET question = ?, answer = ?, sort_order = ?, is_published = ? WHERE id = ?'
      )
      .run(
        patch.question ?? row.question,
        patch.answer ?? row.answer,
        patch.sortOrder ?? row.sort_order,
        patch.isPublished !== undefined ? (patch.isPublished ? 1 : 0) : row.is_published,
        id
      );

    const updated = this.db.prepare('SELECT * FROM faqs WHERE id = ?').get(id) as typeof row;
    return {
      id: updated.id,
      question: updated.question,
      answer: updated.answer,
      sortOrder: updated.sort_order,
      isPublished: updated.is_published === 1,
      createdAt: updated.created_at,
    };
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM faqs WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteSettingsRepository implements SettingsRepository {
  constructor(private readonly db: Database.Database) {}

  getSiteSettings(): SiteSettingsDTO {
    const row = this.db
      .prepare("SELECT value_json FROM site_settings WHERE key = 'site'")
      .get() as { value_json: string } | undefined;
    if (!row) return DEFAULT_SITE_SETTINGS;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...safeJsonParse<Partial<SiteSettingsDTO>>(row.value_json, {}),
    };
  }

  updateSiteSettings(settings: SiteSettingsDTO): SiteSettingsDTO {
    this.db
      .prepare(
        `INSERT INTO site_settings (key, value_json, updated_at)
         VALUES ('site', ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
      )
      .run(JSON.stringify(settings));
    return this.getSiteSettings();
  }
}

export class SqliteAuditLogRepository implements AuditLogRepository {
  constructor(private readonly db: Database.Database) {}

  log(input: {
    id: string;
    actorId: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipAddress?: string | null;
  }): void {
    this.db
      .prepare(
        `INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, metadata_json, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.actorId,
        input.action,
        input.entityType,
        input.entityId ?? null,
        JSON.stringify(input.metadata ?? {}),
        input.ipAddress ?? null
      );
  }

  list(
    filter: ListQuery & { actorId?: string; action?: string }
  ): PaginatedResponse<AuditLogDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.actorId) {
      conditions.push('al.actor_id = ?');
      params.push(filter.actorId);
    }
    if (filter.action) {
      conditions.push('al.action = ?');
      params.push(filter.action);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM audit_logs al ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT al.*, u.email AS actor_email
         FROM audit_logs al
         LEFT JOIN users u ON u.id = al.actor_id
         ${whereSql}
         ORDER BY al.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      actor_id: string | null;
      actor_email: string | null;
      action: string;
      entity_type: string;
      entity_id: string | null;
      metadata_json: string;
      ip_address: string | null;
      created_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        id: r.id,
        actorId: r.actor_id,
        actorEmail: r.actor_email,
        action: r.action,
        entityType: r.entity_type,
        entityId: r.entity_id,
        metadata: safeJsonParse<Record<string, unknown>>(r.metadata_json, {}),
        ipAddress: r.ip_address,
        createdAt: r.created_at,
      })),
      meta,
    };
  }
}
