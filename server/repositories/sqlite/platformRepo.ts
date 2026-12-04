import type Database from 'better-sqlite3';
import type {
  ClassTimingDTO,
  CourseRegistrationDTO,
  DocumentDTO,
  DocumentViewDTO,
  DocumentVisibility,
  HeroSlideDTO,
  InvoiceDTO,
  PaginatedResponse,
  ParentStudentLinkDTO,
  PaymentStatus,
  RegistrationStatus,
  StudentProfileDTO,
} from '../../../shared/types/domain';
import type {
  ClassTimingRepository,
  CourseRegistrationRepository,
  DocumentRepository,
  HeroSlideRepository,
  InvoiceRepository,
  ListQuery,
  ParentStudentRepository,
  StudentProfileRepository,
} from '../interfaces';
import { buildPaginationMeta, buildWhereClause } from './helpers';

export class SqliteStudentProfileRepository implements StudentProfileRepository {
  constructor(private readonly db: Database.Database) {}

  findByUserId(userId: string): StudentProfileDTO | null {
    const row = this.db
      .prepare(
        `SELECT sp.*, u.name AS student_name, u.email AS student_email,
                c.title AS course_title, t.name AS teacher_name
         FROM student_profiles sp
         JOIN users u ON u.id = sp.user_id
         LEFT JOIN courses c ON c.id = sp.course_id
         LEFT JOIN users t ON t.id = sp.teacher_id
         WHERE sp.user_id = ?`
      )
      .get(userId) as
      | {
          user_id: string;
          student_name: string;
          student_email: string;
          roll_no: string;
          level_label: string;
          course_id: string | null;
          course_title: string | null;
          teacher_id: string | null;
          teacher_name: string | null;
          current_module: string;
          completed_modules: number;
          total_modules: number;
          focus_topics: string;
          practice_tasks: string;
          home_support_tip: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      userId: row.user_id,
      studentName: row.student_name,
      studentEmail: row.student_email,
      rollNo: row.roll_no,
      levelLabel: row.level_label,
      courseId: row.course_id,
      courseTitle: row.course_title,
      teacherId: row.teacher_id,
      teacherName: row.teacher_name,
      currentModule: row.current_module,
      completedModules: row.completed_modules,
      totalModules: row.total_modules,
      focusTopics: row.focus_topics,
      practiceTasks: row.practice_tasks,
      homeSupportTip: row.home_support_tip,
      updatedAt: row.updated_at,
    };
  }

  findByRollNo(rollNo: string): StudentProfileDTO | null {
    const row = this.db
      .prepare('SELECT user_id FROM student_profiles WHERE roll_no = ?')
      .get(rollNo) as { user_id: string } | undefined;
    return row ? this.findByUserId(row.user_id) : null;
  }

  list(
    filter: ListQuery & { teacherId?: string; courseId?: string }
  ): PaginatedResponse<StudentProfileDTO> {
    const conditions: string[] = ["u.role = 'student'"];
    const params: unknown[] = [];

    if (filter.teacherId) {
      conditions.push(
        '(sp.teacher_id = ? OR EXISTS (SELECT 1 FROM enrollments e JOIN courses c2 ON c2.id = e.course_id WHERE e.user_id = u.id AND c2.instructor_id = ?))'
      );
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.courseId) {
      conditions.push('sp.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.search?.trim()) {
      conditions.push(
        "(lower(u.name) LIKE ? OR lower(u.email) LIKE ? OR lower(COALESCE(sp.roll_no, '')) LIKE ?)"
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT u.id AS user_id, u.name AS student_name, u.email AS student_email,
                COALESCE(sp.roll_no, '') AS roll_no,
                COALESCE(sp.level_label, 'Level 1') AS level_label,
                sp.course_id, c.title AS course_title,
                sp.teacher_id, t.name AS teacher_name,
                COALESCE(sp.current_module, 'Core Foundations & Labs') AS current_module,
                COALESCE(sp.completed_modules, 0) AS completed_modules,
                COALESCE(sp.total_modules, 42) AS total_modules,
                COALESCE(sp.focus_topics, '') AS focus_topics,
                COALESCE(sp.practice_tasks, '') AS practice_tasks,
                COALESCE(sp.home_support_tip, '') AS home_support_tip,
                COALESCE(sp.updated_at, u.updated_at) AS updated_at
         FROM users u
         LEFT JOIN student_profiles sp ON sp.user_id = u.id
         LEFT JOIN courses c ON c.id = sp.course_id
         LEFT JOIN users t ON t.id = sp.teacher_id
         ${whereSql}
         ORDER BY u.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      user_id: string;
      student_name: string;
      student_email: string;
      roll_no: string;
      level_label: string;
      course_id: string | null;
      course_title: string | null;
      teacher_id: string | null;
      teacher_name: string | null;
      current_module: string;
      completed_modules: number;
      total_modules: number;
      focus_topics: string;
      practice_tasks: string;
      home_support_tip: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        userId: r.user_id,
        studentName: r.student_name,
        studentEmail: r.student_email,
        rollNo: r.roll_no,
        levelLabel: r.level_label,
        courseId: r.course_id,
        courseTitle: r.course_title,
        teacherId: r.teacher_id,
        teacherName: r.teacher_name,
        currentModule: r.current_module,
        completedModules: r.completed_modules,
        totalModules: r.total_modules,
        focusTopics: r.focus_topics,
        practiceTasks: r.practice_tasks,
        homeSupportTip: r.home_support_tip,
        updatedAt: r.updated_at,
      })),
      meta,
    };
  }

  upsert(input: {
    userId: string;
    rollNo?: string;
    levelLabel?: string;
    courseId?: string | null;
    teacherId?: string | null;
    currentModule?: string;
    completedModules?: number;
    totalModules?: number;
    focusTopics?: string;
    practiceTasks?: string;
    homeSupportTip?: string;
  }): StudentProfileDTO {
    const existing = this.findByUserId(input.userId);
    const defaultRoll =
      existing?.rollNo ||
      `D2L-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`;

    const rollNo = input.rollNo ?? defaultRoll;
    const levelLabel = input.levelLabel ?? existing?.levelLabel ?? 'Level 1';
    const courseId =
      input.courseId !== undefined ? input.courseId : (existing?.courseId ?? null);
    const teacherId =
      input.teacherId !== undefined ? input.teacherId : (existing?.teacherId ?? null);
    const currentModule =
      input.currentModule ?? existing?.currentModule ?? 'Core Foundations & Labs';
    const completedModules = input.completedModules ?? existing?.completedModules ?? 0;
    const totalModules = input.totalModules ?? existing?.totalModules ?? 42;
    const focusTopics = input.focusTopics ?? existing?.focusTopics ?? '';
    const practiceTasks = input.practiceTasks ?? existing?.practiceTasks ?? '';
    const homeSupportTip = input.homeSupportTip ?? existing?.homeSupportTip ?? '';

    this.db
      .prepare(
        `INSERT INTO student_profiles (
           user_id, roll_no, level_label, course_id, teacher_id,
           current_module, completed_modules, total_modules,
           focus_topics, practice_tasks, home_support_tip, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(user_id) DO UPDATE SET
           roll_no = excluded.roll_no,
           level_label = excluded.level_label,
           course_id = excluded.course_id,
           teacher_id = excluded.teacher_id,
           current_module = excluded.current_module,
           completed_modules = excluded.completed_modules,
           total_modules = excluded.total_modules,
           focus_topics = excluded.focus_topics,
           practice_tasks = excluded.practice_tasks,
           home_support_tip = excluded.home_support_tip,
           updated_at = datetime('now')`
      )
      .run(
        input.userId,
        rollNo,
        levelLabel,
        courseId,
        teacherId,
        currentModule,
        completedModules,
        totalModules,
        focusTopics,
        practiceTasks,
        homeSupportTip
      );

    const saved = this.findByUserId(input.userId);
    if (!saved) throw new Error('Failed to save student profile');
    return saved;
  }
}

export class SqliteParentStudentRepository implements ParentStudentRepository {
  constructor(private readonly db: Database.Database) {}

  listByParent(parentId: string): ParentStudentLinkDTO[] {
    const rows = this.db
      .prepare(
        `SELECT ps.*, p.name AS parent_name, p.email AS parent_email,
                s.name AS student_name, s.email AS student_email,
                sp.roll_no, sp.level_label
         FROM parent_students ps
         JOIN users p ON p.id = ps.parent_id
         JOIN users s ON s.id = ps.student_id
         LEFT JOIN student_profiles sp ON sp.user_id = s.id
         WHERE ps.parent_id = ?
         ORDER BY ps.created_at ASC`
      )
      .all(parentId) as {
      id: string;
      parent_id: string;
      parent_name: string;
      parent_email: string;
      student_id: string;
      student_name: string;
      student_email: string;
      roll_no: string | null;
      level_label: string | null;
      relationship: string;
      created_at: string;
    }[];

    return rows.map((r) => ({
      id: r.id,
      parentId: r.parent_id,
      parentName: r.parent_name,
      parentEmail: r.parent_email,
      studentId: r.student_id,
      studentName: r.student_name,
      studentEmail: r.student_email,
      rollNo: r.roll_no ?? undefined,
      levelLabel: r.level_label ?? undefined,
      relationship: r.relationship,
      createdAt: r.created_at,
    }));
  }

  listAll(filter: ListQuery): PaginatedResponse<ParentStudentLinkDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(p.name) LIKE ? OR lower(s.name) LIKE ? OR lower(p.email) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }
    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt
         FROM parent_students ps
         JOIN users p ON p.id = ps.parent_id
         JOIN users s ON s.id = ps.student_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT ps.*, p.name AS parent_name, p.email AS parent_email,
                s.name AS student_name, s.email AS student_email,
                sp.roll_no, sp.level_label
         FROM parent_students ps
         JOIN users p ON p.id = ps.parent_id
         JOIN users s ON s.id = ps.student_id
         LEFT JOIN student_profiles sp ON sp.user_id = s.id
         ${whereSql}
         ORDER BY ps.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      parent_id: string;
      parent_name: string;
      parent_email: string;
      student_id: string;
      student_name: string;
      student_email: string;
      roll_no: string | null;
      level_label: string | null;
      relationship: string;
      created_at: string;
    }[];

    return {
      data: rows.map((r) => ({
        id: r.id,
        parentId: r.parent_id,
        parentName: r.parent_name,
        parentEmail: r.parent_email,
        studentId: r.student_id,
        studentName: r.student_name,
        studentEmail: r.student_email,
        rollNo: r.roll_no ?? undefined,
        levelLabel: r.level_label ?? undefined,
        relationship: r.relationship,
        createdAt: r.created_at,
      })),
      meta,
    };
  }

  link(input: {
    id: string;
    parentId: string;
    studentId: string;
    relationship: string;
  }): ParentStudentLinkDTO {
    this.db
      .prepare(
        `INSERT INTO parent_students (id, parent_id, student_id, relationship)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(parent_id, student_id) DO UPDATE SET relationship = excluded.relationship`
      )
      .run(input.id, input.parentId, input.studentId, input.relationship);

    const linked = this.listByParent(input.parentId).find(
      (item) => item.studentId === input.studentId
    );
    if (!linked) throw new Error('Failed to link parent and student');
    return linked;
  }

  unlink(parentId: string, studentId: string): boolean {
    return (
      this.db
        .prepare('DELETE FROM parent_students WHERE parent_id = ? AND student_id = ?')
        .run(parentId, studentId).changes > 0
    );
  }

  isParentOfStudent(parentId: string, studentId: string): boolean {
    const row = this.db
      .prepare('SELECT 1 FROM parent_students WHERE parent_id = ? AND student_id = ?')
      .get(parentId, studentId);
    return Boolean(row);
  }
}

export class SqliteCourseRegistrationRepository implements CourseRegistrationRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): CourseRegistrationDTO | null {
    const row = this.db
      .prepare(
        `SELECT r.*, c.title AS course_title
         FROM course_registrations r
         LEFT JOIN courses c ON c.id = r.course_id
         WHERE r.id = ?`
      )
      .get(id) as
      | {
          id: string;
          parent_name: string;
          student_name: string;
          email: string;
          phone: string;
          program_level: string;
          course_id: string | null;
          course_title: string | null;
          batch_preference: string;
          status: RegistrationStatus;
          notes: string | null;
          converted_user_id: string | null;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      parentName: row.parent_name,
      studentName: row.student_name,
      email: row.email,
      phone: row.phone,
      programLevel: row.program_level,
      courseId: row.course_id,
      courseTitle: row.course_title,
      batchPreference: row.batch_preference,
      status: row.status,
      notes: row.notes,
      convertedUserId: row.converted_user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  list(
    filter: ListQuery & { status?: string; programLevel?: string; courseId?: string }
  ): PaginatedResponse<CourseRegistrationDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (filter.status && filter.status !== 'all') {
      conditions.push('r.status = ?');
      params.push(filter.status);
    }
    if (filter.programLevel && filter.programLevel !== 'all') {
      conditions.push('r.program_level = ?');
      params.push(filter.programLevel);
    }
    if (filter.courseId && filter.courseId !== 'all') {
      conditions.push('r.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(r.parent_name) LIKE ? OR lower(r.student_name) LIKE ? OR lower(r.email) LIKE ? OR r.phone LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term, term);
    }
    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM course_registrations r ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT r.*, c.title AS course_title
         FROM course_registrations r
         LEFT JOIN courses c ON c.id = r.course_id
         ${whereSql}
         ORDER BY r.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      parent_name: string;
      student_name: string;
      email: string;
      phone: string;
      program_level: string;
      course_id: string | null;
      course_title: string | null;
      batch_preference: string;
      status: RegistrationStatus;
      notes: string | null;
      converted_user_id: string | null;
      created_at: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        parentName: row.parent_name,
        studentName: row.student_name,
        email: row.email,
        phone: row.phone,
        programLevel: row.program_level,
        courseId: row.course_id,
        courseTitle: row.course_title,
        batchPreference: row.batch_preference,
        status: row.status,
        notes: row.notes,
        convertedUserId: row.converted_user_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      meta,
    };
  }

  create(
    input: Omit<
      CourseRegistrationDTO,
      'createdAt' | 'updatedAt' | 'courseTitle' | 'convertedUserId' | 'status'
    > & { status?: RegistrationStatus }
  ): CourseRegistrationDTO {
    this.db
      .prepare(
        `INSERT INTO course_registrations (
           id, parent_name, student_name, email, phone, program_level, course_id, batch_preference, status, notes
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.parentName,
        input.studentName,
        input.email.toLowerCase(),
        input.phone,
        input.programLevel,
        input.courseId ?? null,
        input.batchPreference,
        input.status ?? 'pending',
        input.notes ?? null
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create registration');
    return created;
  }

  update(
    id: string,
    patch: Partial<{
      status: RegistrationStatus;
      notes: string | null;
      convertedUserId: string | null;
    }>
  ): CourseRegistrationDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE course_registrations
         SET status = ?, notes = ?, converted_user_id = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        patch.status ?? existing.status,
        patch.notes !== undefined ? patch.notes : existing.notes,
        patch.convertedUserId !== undefined ? patch.convertedUserId : existing.convertedUserId,
        id
      );
    return this.findById(id);
  }
}

export class SqliteClassTimingRepository implements ClassTimingRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): ClassTimingDTO | null {
    const row = this.db
      .prepare(
        `SELECT ct.*, c.title AS course_title, u.name AS teacher_name
         FROM class_timings ct
         JOIN courses c ON c.id = ct.course_id
         LEFT JOIN users u ON u.id = ct.teacher_id
         WHERE ct.id = ?`
      )
      .get(id) as
      | {
          id: string;
          day_of_week: string;
          start_time: string;
          end_time: string;
          course_id: string;
          course_title: string;
          teacher_id: string | null;
          teacher_name: string | null;
          capacity: number;
          is_active: number;
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      dayOfWeek: row.day_of_week,
      startTime: row.start_time,
      endTime: row.end_time,
      courseId: row.course_id,
      courseTitle: row.course_title,
      teacherId: row.teacher_id,
      teacherName: row.teacher_name,
      capacity: row.capacity,
      isActive: row.is_active === 1,
      createdAt: row.created_at,
    };
  }

  list(
    filter: ListQuery & { courseId?: string; teacherId?: string }
  ): PaginatedResponse<ClassTimingDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (filter.courseId) {
      conditions.push('ct.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.teacherId) {
      conditions.push('(ct.teacher_id = ? OR c.instructor_id = ?)');
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.search?.trim()) {
      conditions.push('(lower(ct.day_of_week) LIKE ? OR lower(c.title) LIKE ?)');
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term);
    }
    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM class_timings ct JOIN courses c ON c.id = ct.course_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT ct.*, c.title AS course_title, u.name AS teacher_name
         FROM class_timings ct
         JOIN courses c ON c.id = ct.course_id
         LEFT JOIN users u ON u.id = ct.teacher_id
         ${whereSql}
         ORDER BY ct.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      day_of_week: string;
      start_time: string;
      end_time: string;
      course_id: string;
      course_title: string;
      teacher_id: string | null;
      teacher_name: string | null;
      capacity: number;
      is_active: number;
      created_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        dayOfWeek: row.day_of_week,
        startTime: row.start_time,
        endTime: row.end_time,
        courseId: row.course_id,
        courseTitle: row.course_title,
        teacherId: row.teacher_id,
        teacherName: row.teacher_name,
        capacity: row.capacity,
        isActive: row.is_active === 1,
        createdAt: row.created_at,
      })),
      meta,
    };
  }

  create(
    input: Omit<ClassTimingDTO, 'createdAt' | 'courseTitle' | 'teacherName'>
  ): ClassTimingDTO {
    this.db
      .prepare(
        `INSERT INTO class_timings (id, day_of_week, start_time, end_time, course_id, teacher_id, capacity, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.dayOfWeek,
        input.startTime,
        input.endTime,
        input.courseId,
        input.teacherId ?? null,
        input.capacity,
        input.isActive ? 1 : 0
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create class timing');
    return created;
  }

  update(
    id: string,
    patch: Partial<Omit<ClassTimingDTO, 'id' | 'createdAt' | 'courseTitle' | 'teacherName'>>
  ): ClassTimingDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE class_timings
         SET day_of_week = ?, start_time = ?, end_time = ?, course_id = ?, teacher_id = ?, capacity = ?, is_active = ?
         WHERE id = ?`
      )
      .run(
        patch.dayOfWeek ?? existing.dayOfWeek,
        patch.startTime ?? existing.startTime,
        patch.endTime ?? existing.endTime,
        patch.courseId ?? existing.courseId,
        patch.teacherId !== undefined ? patch.teacherId : existing.teacherId,
        patch.capacity ?? existing.capacity,
        patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : existing.isActive ? 1 : 0,
        id
      );
    return this.findById(id);
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM class_timings WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteDocumentRepository implements DocumentRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): DocumentDTO | null {
    const row = this.db
      .prepare(
        `SELECT d.*, c.title AS course_title, f.original_name AS file_name, f.mime_type, f.size_bytes,
                u.name AS uploader_name,
                (SELECT COUNT(*) FROM document_recipients dr WHERE dr.document_id = d.id) AS recipient_count,
                (SELECT COUNT(*) FROM document_views dv WHERE dv.document_id = d.id) AS views_count
         FROM documents d
         LEFT JOIN courses c ON c.id = d.course_id
         JOIN files f ON f.id = d.file_id
         LEFT JOIN users u ON u.id = d.uploaded_by
         WHERE d.id = ?`
      )
      .get(id) as
      | {
          id: string;
          title: string;
          description: string;
          doc_type: string;
          visibility: DocumentVisibility;
          web_view_only: number;
          course_id: string | null;
          course_title: string | null;
          file_id: string;
          file_name: string;
          mime_type: string;
          size_bytes: number;
          uploaded_by: string | null;
          uploader_name: string | null;
          recipient_count: number;
          views_count: number;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      docType: row.doc_type,
      visibility: row.visibility,
      webViewOnly: row.web_view_only === 1,
      courseId: row.course_id,
      courseTitle: row.course_title,
      fileId: row.file_id,
      fileName: row.file_name,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      uploadedBy: row.uploaded_by,
      uploaderName: row.uploader_name,
      recipientCount: row.recipient_count,
      viewsCount: row.views_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  list(
    filter: ListQuery & {
      visibility?: DocumentVisibility | 'all';
      uploaderId?: string;
      courseId?: string;
      studentId?: string;
    }
  ): PaginatedResponse<DocumentDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.visibility && filter.visibility !== 'all') {
      conditions.push('d.visibility = ?');
      params.push(filter.visibility);
    }
    if (filter.uploaderId) {
      conditions.push('(d.uploaded_by = ? OR d.visibility = ?)');
      params.push(filter.uploaderId, 'public');
    }
    if (filter.courseId) {
      conditions.push('d.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.studentId) {
      conditions.push(
        `(EXISTS (SELECT 1 FROM document_recipients dr WHERE dr.document_id = d.id AND dr.student_id = ?)
          OR d.visibility = 'public'
          OR (d.visibility = 'enrolled' AND d.course_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM enrollments e WHERE e.course_id = d.course_id AND e.user_id = ? AND e.status IN ('approved', 'completed')
          )))`
      );
      params.push(filter.studentId, filter.studentId);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(d.title) LIKE ? OR lower(d.description) LIKE ? OR lower(d.doc_type) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM documents d ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT d.*, c.title AS course_title, f.original_name AS file_name, f.mime_type, f.size_bytes,
                u.name AS uploader_name,
                (SELECT COUNT(*) FROM document_recipients dr WHERE dr.document_id = d.id) AS recipient_count,
                (SELECT COUNT(*) FROM document_views dv WHERE dv.document_id = d.id) AS views_count
         FROM documents d
         LEFT JOIN courses c ON c.id = d.course_id
         JOIN files f ON f.id = d.file_id
         LEFT JOIN users u ON u.id = d.uploaded_by
         ${whereSql}
         ORDER BY d.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      title: string;
      description: string;
      doc_type: string;
      visibility: DocumentVisibility;
      web_view_only: number;
      course_id: string | null;
      course_title: string | null;
      file_id: string;
      file_name: string;
      mime_type: string;
      size_bytes: number;
      uploaded_by: string | null;
      uploader_name: string | null;
      recipient_count: number;
      views_count: number;
      created_at: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        docType: row.doc_type,
        visibility: row.visibility,
        webViewOnly: row.web_view_only === 1,
        courseId: row.course_id,
        courseTitle: row.course_title,
        fileId: row.file_id,
        fileName: row.file_name,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        uploadedBy: row.uploaded_by,
        uploaderName: row.uploader_name,
        recipientCount: row.recipient_count,
        viewsCount: row.views_count,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      meta,
    };
  }

  create(
    input: Omit<
      DocumentDTO,
      | 'createdAt'
      | 'updatedAt'
      | 'courseTitle'
      | 'fileName'
      | 'mimeType'
      | 'sizeBytes'
      | 'uploaderName'
      | 'recipientCount'
      | 'viewsCount'
    >
  ): DocumentDTO {
    this.db
      .prepare(
        `INSERT INTO documents (id, title, description, doc_type, visibility, web_view_only, course_id, file_id, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.title,
        input.description,
        input.docType.toUpperCase(),
        input.visibility,
        input.webViewOnly ? 1 : 0,
        input.courseId ?? null,
        input.fileId,
        input.uploadedBy ?? null
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create document');
    return created;
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM documents WHERE id = ?').run(id).changes > 0;
  }

  sendToStudents(documentId: string, studentIds: string[], sentBy: string): number {
    const stmt = this.db.prepare(
      `INSERT INTO document_recipients (id, document_id, student_id, sent_by)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(document_id, student_id) DO NOTHING`
    );
    let inserted = 0;
    const tx = this.db.transaction(() => {
      for (const sid of studentIds) {
        const res = stmt.run(`${documentId}:${sid}`, documentId, sid, sentBy);
        inserted += res.changes;
      }
    });
    tx();
    return inserted;
  }

  listRecipients(
    documentId: string
  ): { studentId: string; studentName: string; studentEmail: string; sentAt: string }[] {
    const rows = this.db
      .prepare(
        `SELECT dr.student_id, u.name AS student_name, u.email AS student_email, dr.sent_at
         FROM document_recipients dr
         JOIN users u ON u.id = dr.student_id
         WHERE dr.document_id = ?
         ORDER BY dr.sent_at DESC`
      )
      .all(documentId) as {
      student_id: string;
      student_name: string;
      student_email: string;
      sent_at: string;
    }[];
    return rows.map((r) => ({
      studentId: r.student_id,
      studentName: r.student_name,
      studentEmail: r.student_email,
      sentAt: r.sent_at,
    }));
  }

  isRecipient(documentId: string, studentId: string): boolean {
    const row = this.db
      .prepare('SELECT 1 FROM document_recipients WHERE document_id = ? AND student_id = ?')
      .get(documentId, studentId);
    return Boolean(row);
  }

  logView(input: {
    id: string;
    documentId: string;
    viewerId: string | null;
    viewerName: string;
    ipAddress: string | null;
  }): DocumentViewDTO {
    this.db
      .prepare(
        `INSERT INTO document_views (id, document_id, viewer_id, viewer_name, ip_address)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(input.id, input.documentId, input.viewerId, input.viewerName, input.ipAddress);

    const row = this.db.prepare('SELECT * FROM document_views WHERE id = ?').get(input.id) as {
      id: string;
      document_id: string;
      viewer_id: string | null;
      viewer_name: string;
      ip_address: string | null;
      viewed_at: string;
    };

    return {
      id: row.id,
      documentId: row.document_id,
      viewerId: row.viewer_id,
      viewerName: row.viewer_name,
      ipAddress: row.ip_address,
      viewedAt: row.viewed_at,
    };
  }

  listViews(documentId: string): DocumentViewDTO[] {
    const rows = this.db
      .prepare(
        'SELECT * FROM document_views WHERE document_id = ? ORDER BY viewed_at DESC LIMIT 100'
      )
      .all(documentId) as {
      id: string;
      document_id: string;
      viewer_id: string | null;
      viewer_name: string;
      ip_address: string | null;
      viewed_at: string;
    }[];

    return rows.map((r) => ({
      id: r.id,
      documentId: r.document_id,
      viewerId: r.viewer_id,
      viewerName: r.viewer_name,
      ipAddress: r.ip_address,
      viewedAt: r.viewed_at,
    }));
  }
}

export class SqliteInvoiceRepository implements InvoiceRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): InvoiceDTO | null {
    const row = this.db
      .prepare(
        `SELECT inv.*, u.name AS student_name, u.email AS student_email,
                sp.roll_no, c.title AS course_title
         FROM invoices inv
         JOIN users u ON u.id = inv.student_id
         LEFT JOIN student_profiles sp ON sp.user_id = u.id
         LEFT JOIN courses c ON c.id = inv.course_id
         WHERE inv.id = ?`
      )
      .get(id) as
      | {
          id: string;
          receipt_no: string;
          student_id: string;
          student_name: string;
          student_email: string;
          roll_no: string | null;
          course_id: string | null;
          course_title: string | null;
          amount_inr: number;
          status: PaymentStatus;
          description: string;
          due_date: string;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      receiptNo: row.receipt_no,
      studentId: row.student_id,
      studentName: row.student_name,
      studentEmail: row.student_email,
      rollNo: row.roll_no ?? undefined,
      courseId: row.course_id,
      courseTitle: row.course_title,
      amountInr: row.amount_inr,
      status: row.status,
      description: row.description,
      dueDate: row.due_date,
      paidAt: row.paid_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  list(
    filter: ListQuery & {
      studentId?: string;
      status?: PaymentStatus | 'all';
      sinceIso?: string;
      untilIso?: string;
    }
  ): PaginatedResponse<InvoiceDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.studentId) {
      conditions.push('inv.student_id = ?');
      params.push(filter.studentId);
    }
    if (filter.status && filter.status !== 'all') {
      conditions.push('inv.status = ?');
      params.push(filter.status);
    }
    if (filter.sinceIso) {
      conditions.push('inv.created_at >= ?');
      params.push(filter.sinceIso);
    }
    if (filter.untilIso) {
      conditions.push('inv.created_at <= ?');
      params.push(filter.untilIso);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(u.name) LIKE ? OR lower(inv.receipt_no) LIKE ? OR lower(inv.description) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM invoices inv JOIN users u ON u.id = inv.student_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT inv.*, u.name AS student_name, u.email AS student_email,
                sp.roll_no, c.title AS course_title
         FROM invoices inv
         JOIN users u ON u.id = inv.student_id
         LEFT JOIN student_profiles sp ON sp.user_id = u.id
         LEFT JOIN courses c ON c.id = inv.course_id
         ${whereSql}
         ORDER BY inv.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      receipt_no: string;
      student_id: string;
      student_name: string;
      student_email: string;
      roll_no: string | null;
      course_id: string | null;
      course_title: string | null;
      amount_inr: number;
      status: PaymentStatus;
      description: string;
      due_date: string;
      paid_at: string | null;
      created_at: string;
      updated_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        receiptNo: row.receipt_no,
        studentId: row.student_id,
        studentName: row.student_name,
        studentEmail: row.student_email,
        rollNo: row.roll_no ?? undefined,
        courseId: row.course_id,
        courseTitle: row.course_title,
        amountInr: row.amount_inr,
        status: row.status,
        description: row.description,
        dueDate: row.due_date,
        paidAt: row.paid_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      meta,
    };
  }

  create(input: {
    id: string;
    receiptNo: string;
    studentId: string;
    courseId: string | null;
    amountInr: number;
    status: PaymentStatus;
    description: string;
    dueDate: string;
    paidAt?: string | null;
  }): InvoiceDTO {
    const paidAt = input.paidAt ?? (input.status === 'paid' ? new Date().toISOString() : null);
    this.db
      .prepare(
        `INSERT INTO invoices (id, receipt_no, student_id, course_id, amount_inr, status, description, due_date, paid_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.receiptNo,
        input.studentId,
        input.courseId,
        input.amountInr,
        input.status,
        input.description,
        input.dueDate,
        paidAt
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create invoice');
    return created;
  }

  update(
    id: string,
    patch: Partial<{
      status: PaymentStatus;
      amountInr: number;
      description: string;
      dueDate: string;
      paidAt: string | null;
    }>
  ): InvoiceDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    const nextStatus = patch.status ?? existing.status;
    const nextPaidAt =
      patch.paidAt !== undefined
        ? patch.paidAt
        : nextStatus === 'paid' && !existing.paidAt
          ? new Date().toISOString()
          : existing.paidAt;
    this.db
      .prepare(
        `UPDATE invoices
         SET status = ?, amount_inr = ?, description = ?, due_date = ?, paid_at = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        nextStatus,
        patch.amountInr ?? existing.amountInr,
        patch.description ?? existing.description,
        patch.dueDate ?? existing.dueDate,
        nextPaidAt,
        id
      );
    return this.findById(id);
  }
}

export class SqliteHeroSlideRepository implements HeroSlideRepository {
  constructor(private readonly db: Database.Database) {}

  list(includeInactive = false): HeroSlideDTO[] {
    const sql = includeInactive
      ? 'SELECT * FROM hero_slides ORDER BY sort_order ASC, created_at ASC'
      : 'SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC';
    const rows = this.db.prepare(sql).all() as {
      id: string;
      pill: string;
      title: string;
      subtitle: string;
      image_url: string;
      primary_label: string;
      primary_link: string;
      secondary_label: string;
      secondary_link: string;
      sort_order: number;
      is_active: number;
      created_at: string;
    }[];
    return rows.map((r) => ({
      id: r.id,
      pill: r.pill,
      title: r.title,
      subtitle: r.subtitle,
      imageUrl: r.image_url,
      primaryLabel: r.primary_label,
      primaryLink: r.primary_link,
      secondaryLabel: r.secondary_label,
      secondaryLink: r.secondary_link,
      sortOrder: r.sort_order,
      isActive: r.is_active === 1,
      createdAt: r.created_at,
    }));
  }

  create(input: Omit<HeroSlideDTO, 'createdAt'>): HeroSlideDTO {
    this.db
      .prepare(
        `INSERT INTO hero_slides (
           id, pill, title, subtitle, image_url,
           primary_label, primary_link, secondary_label, secondary_link,
           sort_order, is_active
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.pill,
        input.title,
        input.subtitle,
        input.imageUrl,
        input.primaryLabel,
        input.primaryLink,
        input.secondaryLabel,
        input.secondaryLink,
        input.sortOrder,
        input.isActive ? 1 : 0
      );
    return this.list(true).find((s) => s.id === input.id)!;
  }

  update(
    id: string,
    patch: Partial<Omit<HeroSlideDTO, 'id' | 'createdAt'>>
  ): HeroSlideDTO | null {
    const existing = this.list(true).find((s) => s.id === id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE hero_slides
         SET pill = ?, title = ?, subtitle = ?, image_url = ?,
             primary_label = ?, primary_link = ?, secondary_label = ?, secondary_link = ?,
             sort_order = ?, is_active = ?
         WHERE id = ?`
      )
      .run(
        patch.pill ?? existing.pill,
        patch.title ?? existing.title,
        patch.subtitle ?? existing.subtitle,
        patch.imageUrl ?? existing.imageUrl,
        patch.primaryLabel ?? existing.primaryLabel,
        patch.primaryLink ?? existing.primaryLink,
        patch.secondaryLabel ?? existing.secondaryLabel,
        patch.secondaryLink ?? existing.secondaryLink,
        patch.sortOrder ?? existing.sortOrder,
        patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : existing.isActive ? 1 : 0,
        id
      );
    return this.list(true).find((s) => s.id === id) ?? null;
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM hero_slides WHERE id = ?').run(id).changes > 0;
  }
}
