import type Database from 'better-sqlite3';
import type {
  AssignmentDTO,
  AttendanceDTO,
  AttendanceStatus,
  BatchDTO,
  EnrollmentDTO,
  PaginatedResponse,
  SessionDTO,
  SubmissionDTO,
} from '../../../shared/types/domain';
import type {
  AssignmentRepository,
  AttendanceRepository,
  BatchRepository,
  EnrollmentRepository,
  ListQuery,
  SessionRepository,
  SubmissionRepository,
} from '../interfaces';
import { buildPaginationMeta, buildWhereClause } from './helpers';

export class SqliteBatchRepository implements BatchRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): BatchDTO | null {
    const row = this.db
      .prepare(
        `SELECT b.*, c.title AS course_title, u.name AS teacher_name
         FROM batches b
         JOIN courses c ON c.id = b.course_id
         LEFT JOIN users u ON u.id = b.teacher_id
         WHERE b.id = ?`
      )
      .get(id) as
      | {
          id: string;
          course_id: string;
          course_title: string;
          name: string;
          schedule_label: string;
          teacher_id: string | null;
          teacher_name: string | null;
          start_date: string;
          end_date: string | null;
          capacity: number;
          status: BatchDTO['status'];
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      courseId: row.course_id,
      courseTitle: row.course_title,
      name: row.name,
      scheduleLabel: row.schedule_label,
      teacherId: row.teacher_id,
      teacherName: row.teacher_name,
      startDate: row.start_date,
      endDate: row.end_date,
      capacity: row.capacity,
      status: row.status,
      createdAt: row.created_at,
    };
  }

  list(
    filter: ListQuery & { courseId?: string; teacherId?: string }
  ): PaginatedResponse<BatchDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.courseId) {
      conditions.push('b.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.teacherId) {
      conditions.push('(b.teacher_id = ? OR c.instructor_id = ?)');
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.search?.trim()) {
      conditions.push('(lower(b.name) LIKE ? OR lower(c.title) LIKE ?)');
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM batches b JOIN courses c ON c.id = b.course_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT b.*, c.title AS course_title, u.name AS teacher_name
         FROM batches b
         JOIN courses c ON c.id = b.course_id
         LEFT JOIN users u ON u.id = b.teacher_id
         ${whereSql}
         ORDER BY b.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      course_id: string;
      course_title: string;
      name: string;
      schedule_label: string;
      teacher_id: string | null;
      teacher_name: string | null;
      start_date: string;
      end_date: string | null;
      capacity: number;
      status: BatchDTO['status'];
      created_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        courseId: row.course_id,
        courseTitle: row.course_title,
        name: row.name,
        scheduleLabel: row.schedule_label,
        teacherId: row.teacher_id,
        teacherName: row.teacher_name,
        startDate: row.start_date,
        endDate: row.end_date,
        capacity: row.capacity,
        status: row.status,
        createdAt: row.created_at,
      })),
      meta,
    };
  }

  create(input: Omit<BatchDTO, 'createdAt' | 'courseTitle' | 'teacherName'>): BatchDTO {
    this.db
      .prepare(
        `INSERT INTO batches (id, course_id, name, schedule_label, teacher_id, start_date, end_date, capacity, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.courseId,
        input.name,
        input.scheduleLabel,
        input.teacherId,
        input.startDate,
        input.endDate,
        input.capacity,
        input.status
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create batch');
    return created;
  }

  update(id: string, patch: Partial<Omit<BatchDTO, 'id' | 'createdAt'>>): BatchDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE batches SET name = ?, schedule_label = ?, teacher_id = ?, start_date = ?, end_date = ?, capacity = ?, status = ?
         WHERE id = ?`
      )
      .run(
        patch.name ?? existing.name,
        patch.scheduleLabel ?? existing.scheduleLabel,
        patch.teacherId !== undefined ? patch.teacherId : existing.teacherId,
        patch.startDate ?? existing.startDate,
        patch.endDate !== undefined ? patch.endDate : existing.endDate,
        patch.capacity ?? existing.capacity,
        patch.status ?? existing.status,
        id
      );
    return this.findById(id);
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM batches WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteSessionRepository implements SessionRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): SessionDTO | null {
    const row = this.db
      .prepare(
        `SELECT s.*, c.title AS course_title, b.name AS batch_name,
                u_t.name AS teacher_name, u_s.name AS student_name
         FROM sessions s
         JOIN courses c ON c.id = s.course_id
         LEFT JOIN batches b ON b.id = s.batch_id
         LEFT JOIN users u_t ON u_t.id = COALESCE(s.teacher_id, b.teacher_id, c.instructor_id)
         LEFT JOIN users u_s ON u_s.id = s.student_id
         WHERE s.id = ?`
      )
      .get(id) as
      | {
          id: string;
          batch_id: string | null;
          course_id: string;
          course_title: string;
          batch_name: string | null;
          teacher_id: string | null;
          teacher_name: string | null;
          student_id: string | null;
          student_name: string | null;
          title: string;
          session_date: string;
          duration_minutes: number;
          meeting_url: string | null;
          notes: string | null;
          status: SessionDTO['status'];
          created_at: string;
        }
      | undefined;
    if (!row) return null;
    return {
      id: row.id,
      batchId: row.batch_id,
      courseId: row.course_id,
      courseTitle: row.course_title,
      batchName: row.batch_name ?? undefined,
      teacherId: row.teacher_id,
      teacherName: row.teacher_name,
      studentId: row.student_id,
      studentName: row.student_name,
      title: row.title,
      sessionDate: row.session_date,
      durationMinutes: row.duration_minutes,
      meetingUrl: row.meeting_url,
      notes: row.notes,
      status: row.status ?? 'scheduled',
      createdAt: row.created_at,
    };
  }

  list(
    filter: ListQuery & {
      courseId?: string;
      batchId?: string;
      teacherId?: string;
      studentId?: string;
    }
  ): PaginatedResponse<SessionDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.courseId) {
      conditions.push('s.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.batchId) {
      conditions.push('s.batch_id = ?');
      params.push(filter.batchId);
    }
    if (filter.teacherId) {
      conditions.push('(s.teacher_id = ? OR b.teacher_id = ? OR c.instructor_id = ?)');
      params.push(filter.teacherId, filter.teacherId, filter.teacherId);
    }
    if (filter.studentId) {
      conditions.push(
        "(s.student_id = ? OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = s.course_id AND e.user_id = ? AND e.status IN ('approved', 'completed')))"
      );
      params.push(filter.studentId, filter.studentId);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM sessions s LEFT JOIN batches b ON b.id = s.batch_id JOIN courses c ON c.id = s.course_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT s.*, c.title AS course_title, b.name AS batch_name,
                u_t.name AS teacher_name, u_s.name AS student_name
         FROM sessions s
         LEFT JOIN batches b ON b.id = s.batch_id
         JOIN courses c ON c.id = s.course_id
         LEFT JOIN users u_t ON u_t.id = COALESCE(s.teacher_id, b.teacher_id, c.instructor_id)
         LEFT JOIN users u_s ON u_s.id = s.student_id
         ${whereSql}
         ORDER BY s.session_date ASC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      batch_id: string | null;
      course_id: string;
      course_title: string;
      batch_name: string | null;
      teacher_id: string | null;
      teacher_name: string | null;
      student_id: string | null;
      student_name: string | null;
      title: string;
      session_date: string;
      duration_minutes: number;
      meeting_url: string | null;
      notes: string | null;
      status: SessionDTO['status'];
      created_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        batchId: row.batch_id,
        courseId: row.course_id,
        courseTitle: row.course_title,
        batchName: row.batch_name ?? undefined,
        teacherId: row.teacher_id,
        teacherName: row.teacher_name,
        studentId: row.student_id,
        studentName: row.student_name,
        title: row.title,
        sessionDate: row.session_date,
        durationMinutes: row.duration_minutes,
        meetingUrl: row.meeting_url,
        notes: row.notes,
        status: row.status ?? 'scheduled',
        createdAt: row.created_at,
      })),
      meta,
    };
  }

  create(input: Omit<SessionDTO, 'createdAt' | 'courseTitle' | 'batchName'>): SessionDTO {
    this.db
      .prepare(
        `INSERT INTO sessions (id, batch_id, course_id, teacher_id, student_id, title, session_date, duration_minutes, meeting_url, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.batchId ?? null,
        input.courseId,
        input.teacherId ?? null,
        input.studentId ?? null,
        input.title,
        input.sessionDate,
        input.durationMinutes,
        input.meetingUrl,
        input.notes,
        input.status ?? 'scheduled'
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create session');
    return created;
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM sessions WHERE id = ?').run(id).changes > 0;
  }
}

interface EnrollmentRow {
  id: string;
  user_id: string;
  course_id: string;
  batch_id: string | null;
  applicant_name: string;
  applicant_email: string;
  course_title: string;
  batch_name: string | null;
  status: EnrollmentDTO['status'];
  payment_status: EnrollmentDTO['paymentStatus'];
  progress_percent: number;
  reviewer_notes: string | null;
  created_at: string;
  updated_at: string;
}

function mapEnrollment(row: EnrollmentRow): EnrollmentDTO {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    batchId: row.batch_id,
    studentName: row.applicant_name,
    studentEmail: row.applicant_email,
    courseTitle: row.course_title,
    batchName: row.batch_name,
    status: row.status,
    paymentStatus: row.payment_status,
    progressPercent: row.progress_percent,
    reviewerNotes: row.reviewer_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteEnrollmentRepository implements EnrollmentRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): EnrollmentDTO | null {
    const row = this.db
      .prepare(
        `SELECT e.*, c.title AS course_title, b.name AS batch_name
         FROM enrollments e
         JOIN courses c ON c.id = e.course_id
         LEFT JOIN batches b ON b.id = e.batch_id
         WHERE e.id = ?`
      )
      .get(id) as EnrollmentRow | undefined;
    return row ? mapEnrollment(row) : null;
  }

  findByUserAndCourse(userId: string, courseId: string): EnrollmentDTO | null {
    const row = this.db
      .prepare(
        `SELECT e.*, c.title AS course_title, b.name AS batch_name
         FROM enrollments e
         JOIN courses c ON c.id = e.course_id
         LEFT JOIN batches b ON b.id = e.batch_id
         WHERE e.user_id = ? AND e.course_id = ?`
      )
      .get(userId, courseId) as EnrollmentRow | undefined;
    return row ? mapEnrollment(row) : null;
  }

  list(
    filter: ListQuery & {
      userId?: string;
      courseId?: string;
      teacherId?: string;
      status?: string;
    }
  ): PaginatedResponse<EnrollmentDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.userId) {
      conditions.push('e.user_id = ?');
      params.push(filter.userId);
    }
    if (filter.courseId) {
      conditions.push('e.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.teacherId) {
      conditions.push('(c.instructor_id = ? OR b.teacher_id = ?)');
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.status && filter.status !== 'all') {
      conditions.push('e.status = ?');
      params.push(filter.status);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(e.applicant_name) LIKE ? OR lower(e.applicant_email) LIKE ? OR lower(c.title) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM enrollments e JOIN courses c ON c.id = e.course_id LEFT JOIN batches b ON b.id = e.batch_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT e.*, c.title AS course_title, b.name AS batch_name
         FROM enrollments e
         JOIN courses c ON c.id = e.course_id
         LEFT JOIN batches b ON b.id = e.batch_id
         ${whereSql}
         ORDER BY e.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as EnrollmentRow[];

    return { data: rows.map(mapEnrollment), meta };
  }

  create(input: {
    id: string;
    userId: string;
    courseId: string;
    batchId: string | null;
    applicantName: string;
    applicantEmail: string;
    status: EnrollmentDTO['status'];
    paymentStatus: EnrollmentDTO['paymentStatus'];
  }): EnrollmentDTO {
    this.db
      .prepare(
        `INSERT INTO enrollments (id, user_id, course_id, batch_id, applicant_name, applicant_email, status, payment_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.userId,
        input.courseId,
        input.batchId,
        input.applicantName,
        input.applicantEmail,
        input.status,
        input.paymentStatus
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create enrollment');
    return created;
  }

  update(
    id: string,
    patch: Partial<{
      status: EnrollmentDTO['status'];
      paymentStatus: EnrollmentDTO['paymentStatus'];
      batchId: string | null;
      progressPercent: number;
      reviewerNotes: string | null;
    }>
  ): EnrollmentDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    this.db
      .prepare(
        `UPDATE enrollments
         SET status = ?, payment_status = ?, batch_id = ?, progress_percent = ?, reviewer_notes = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        patch.status ?? existing.status,
        patch.paymentStatus ?? existing.paymentStatus,
        patch.batchId !== undefined ? patch.batchId : existing.batchId,
        patch.progressPercent ?? existing.progressPercent,
        patch.reviewerNotes !== undefined ? patch.reviewerNotes : existing.reviewerNotes,
        id
      );
    return this.findById(id);
  }

  countByStatus(): { status: string; count: number }[] {
    return this.db
      .prepare('SELECT status, COUNT(*) AS count FROM enrollments GROUP BY status')
      .all() as { status: string; count: number }[];
  }

  isUserEnrolledInCourse(userId: string, courseId: string): boolean {
    const row = this.db
      .prepare(
        "SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ? AND status IN ('approved', 'completed')"
      )
      .get(userId, courseId);
    return Boolean(row);
  }
}

export class SqliteAttendanceRepository implements AttendanceRepository {
  constructor(private readonly db: Database.Database) {}

  listBySession(sessionId: string): AttendanceDTO[] {
    const rows = this.db
      .prepare(
        `SELECT a.*, u.name AS student_name, u.email AS student_email
         FROM attendance a
         JOIN users u ON u.id = a.student_id
         WHERE a.session_id = ?
         ORDER BY u.name ASC`
      )
      .all(sessionId) as {
      id: string;
      session_id: string;
      student_id: string;
      student_name: string;
      student_email: string;
      status: AttendanceStatus;
      marked_by: string | null;
      marked_at: string;
    }[];

    return rows.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      studentId: r.student_id,
      studentName: r.student_name,
      studentEmail: r.student_email,
      status: r.status,
      markedBy: r.marked_by,
      markedAt: r.marked_at,
    }));
  }

  listByStudent(studentId: string, courseId?: string): AttendanceDTO[] {
    const sql = courseId
      ? `SELECT a.*, u.name AS student_name, u.email AS student_email
         FROM attendance a
         JOIN sessions s ON s.id = a.session_id
         JOIN users u ON u.id = a.student_id
         WHERE a.student_id = ? AND s.course_id = ?
         ORDER BY s.session_date DESC`
      : `SELECT a.*, u.name AS student_name, u.email AS student_email
         FROM attendance a
         JOIN sessions s ON s.id = a.session_id
         JOIN users u ON u.id = a.student_id
         WHERE a.student_id = ?
         ORDER BY s.session_date DESC`;
    const rows = (
      courseId
        ? this.db.prepare(sql).all(studentId, courseId)
        : this.db.prepare(sql).all(studentId)
    ) as {
      id: string;
      session_id: string;
      student_id: string;
      student_name: string;
      student_email: string;
      status: AttendanceStatus;
      marked_by: string | null;
      marked_at: string;
    }[];

    return rows.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      studentId: r.student_id,
      studentName: r.student_name,
      studentEmail: r.student_email,
      status: r.status,
      markedBy: r.marked_by,
      markedAt: r.marked_at,
    }));
  }

  upsertMany(
    sessionId: string,
    records: { id: string; studentId: string; status: AttendanceStatus }[],
    markedBy: string
  ): AttendanceDTO[] {
    const stmt = this.db.prepare(
      `INSERT INTO attendance (id, session_id, student_id, status, marked_by, marked_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(session_id, student_id)
       DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by, marked_at = datetime('now')`
    );
    const tx = this.db.transaction(() => {
      for (const r of records) {
        stmt.run(r.id, sessionId, r.studentId, r.status, markedBy);
      }
    });
    tx();
    return this.listBySession(sessionId);
  }
}

export class SqliteAssignmentRepository implements AssignmentRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): AssignmentDTO | null {
    const row = this.db
      .prepare(
        `SELECT a.*, c.title AS course_title
         FROM assignments a
         JOIN courses c ON c.id = a.course_id
         WHERE a.id = ?`
      )
      .get(id) as
      | {
          id: string;
          course_id: string;
          course_title: string;
          batch_id: string | null;
          teacher_id: string;
          title: string;
          description: string;
          due_date: string;
          max_points: number;
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      courseId: row.course_id,
      courseTitle: row.course_title,
      batchId: row.batch_id,
      teacherId: row.teacher_id,
      title: row.title,
      description: row.description,
      dueDate: row.due_date,
      maxPoints: row.max_points,
      createdAt: row.created_at,
    };
  }

  list(
    filter: ListQuery & { courseId?: string; teacherId?: string; studentId?: string }
  ): PaginatedResponse<AssignmentDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.courseId) {
      conditions.push('a.course_id = ?');
      params.push(filter.courseId);
    }
    if (filter.teacherId) {
      conditions.push('(a.teacher_id = ? OR c.instructor_id = ?)');
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.studentId) {
      conditions.push(
        "EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = a.course_id AND e.user_id = ? AND e.status IN ('approved', 'completed'))"
      );
      params.push(filter.studentId);
    }
    if (filter.search?.trim()) {
      conditions.push('(lower(a.title) LIKE ? OR lower(c.title) LIKE ?)');
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignments a JOIN courses c ON c.id = a.course_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT a.*, c.title AS course_title
         FROM assignments a
         JOIN courses c ON c.id = a.course_id
         ${whereSql}
         ORDER BY a.due_date ASC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      course_id: string;
      course_title: string;
      batch_id: string | null;
      teacher_id: string;
      title: string;
      description: string;
      due_date: string;
      max_points: number;
      created_at: string;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        courseId: row.course_id,
        courseTitle: row.course_title,
        batchId: row.batch_id,
        teacherId: row.teacher_id,
        title: row.title,
        description: row.description,
        dueDate: row.due_date,
        maxPoints: row.max_points,
        createdAt: row.created_at,
      })),
      meta,
    };
  }

  create(input: Omit<AssignmentDTO, 'createdAt' | 'courseTitle'>): AssignmentDTO {
    this.db
      .prepare(
        `INSERT INTO assignments (id, course_id, batch_id, teacher_id, title, description, due_date, max_points)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.courseId,
        input.batchId,
        input.teacherId,
        input.title,
        input.description,
        input.dueDate,
        input.maxPoints
      );
    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create assignment');
    return created;
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM assignments WHERE id = ?').run(id).changes > 0;
  }
}

export class SqliteSubmissionRepository implements SubmissionRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): SubmissionDTO | null {
    const row = this.db
      .prepare(
        `SELECT s.*, a.title AS assignment_title, a.course_id, u.name AS student_name, u.email AS student_email, f.original_name AS file_name
         FROM submissions s
         JOIN assignments a ON a.id = s.assignment_id
         JOIN users u ON u.id = s.student_id
         LEFT JOIN files f ON f.id = s.file_id
         WHERE s.id = ?`
      )
      .get(id) as
      | {
          id: string;
          assignment_id: string;
          assignment_title: string;
          course_id: string;
          student_id: string;
          student_name: string;
          student_email: string;
          content_text: string;
          file_id: string | null;
          file_name: string | null;
          status: 'submitted' | 'graded';
          score: number | null;
          feedback: string | null;
          graded_by: string | null;
          submitted_at: string;
          graded_at: string | null;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      assignmentId: row.assignment_id,
      assignmentTitle: row.assignment_title,
      courseId: row.course_id,
      studentId: row.student_id,
      studentName: row.student_name,
      studentEmail: row.student_email,
      contentText: row.content_text,
      fileId: row.file_id,
      fileName: row.file_name,
      status: row.status,
      score: row.score,
      feedback: row.feedback,
      gradedBy: row.graded_by,
      submittedAt: row.submitted_at,
      gradedAt: row.graded_at,
    };
  }

  findByAssignmentAndStudent(assignmentId: string, studentId: string): SubmissionDTO | null {
    const row = this.db
      .prepare('SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?')
      .get(assignmentId, studentId) as { id: string } | undefined;
    return row ? this.findById(row.id) : null;
  }

  list(
    filter: ListQuery & {
      assignmentId?: string;
      teacherId?: string;
      studentId?: string;
      status?: 'submitted' | 'graded';
    }
  ): PaginatedResponse<SubmissionDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.assignmentId) {
      conditions.push('s.assignment_id = ?');
      params.push(filter.assignmentId);
    }
    if (filter.teacherId) {
      conditions.push('(a.teacher_id = ? OR c.instructor_id = ?)');
      params.push(filter.teacherId, filter.teacherId);
    }
    if (filter.studentId) {
      conditions.push('s.student_id = ?');
      params.push(filter.studentId);
    }
    if (filter.status) {
      conditions.push('s.status = ?');
      params.push(filter.status);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id ${whereSql}`
      )
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT s.*, a.title AS assignment_title, a.course_id, u.name AS student_name, u.email AS student_email, f.original_name AS file_name
         FROM submissions s
         JOIN assignments a ON a.id = s.assignment_id
         JOIN courses c ON c.id = a.course_id
         JOIN users u ON u.id = s.student_id
         LEFT JOIN files f ON f.id = s.file_id
         ${whereSql}
         ORDER BY s.submitted_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as {
      id: string;
      assignment_id: string;
      assignment_title: string;
      course_id: string;
      student_id: string;
      student_name: string;
      student_email: string;
      content_text: string;
      file_id: string | null;
      file_name: string | null;
      status: 'submitted' | 'graded';
      score: number | null;
      feedback: string | null;
      graded_by: string | null;
      submitted_at: string;
      graded_at: string | null;
    }[];

    return {
      data: rows.map((row) => ({
        id: row.id,
        assignmentId: row.assignment_id,
        assignmentTitle: row.assignment_title,
        courseId: row.course_id,
        studentId: row.student_id,
        studentName: row.student_name,
        studentEmail: row.student_email,
        contentText: row.content_text,
        fileId: row.file_id,
        fileName: row.file_name,
        status: row.status,
        score: row.score,
        feedback: row.feedback,
        gradedBy: row.graded_by,
        submittedAt: row.submitted_at,
        gradedAt: row.graded_at,
      })),
      meta,
    };
  }

  upsertSubmission(input: {
    id: string;
    assignmentId: string;
    studentId: string;
    contentText: string;
    fileId: string | null;
  }): SubmissionDTO {
    this.db
      .prepare(
        `INSERT INTO submissions (id, assignment_id, student_id, content_text, file_id, status, submitted_at)
         VALUES (?, ?, ?, ?, ?, 'submitted', datetime('now'))
         ON CONFLICT(assignment_id, student_id)
         DO UPDATE SET content_text = excluded.content_text, file_id = COALESCE(excluded.file_id, submissions.file_id), submitted_at = datetime('now')`
      )
      .run(input.id, input.assignmentId, input.studentId, input.contentText, input.fileId);

    const saved = this.findByAssignmentAndStudent(input.assignmentId, input.studentId);
    if (!saved) throw new Error('Failed to save submission');
    return saved;
  }

  grade(
    id: string,
    input: { score: number; feedback: string; gradedBy: string }
  ): SubmissionDTO | null {
    const res = this.db
      .prepare(
        `UPDATE submissions
         SET status = 'graded', score = ?, feedback = ?, graded_by = ?, graded_at = datetime('now')
         WHERE id = ?`
      )
      .run(input.score, input.feedback, input.gradedBy, id);
    if (res.changes === 0) return null;
    return this.findById(id);
  }
}
