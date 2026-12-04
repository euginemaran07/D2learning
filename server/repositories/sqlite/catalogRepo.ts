import type Database from 'better-sqlite3';
import type {
  CourseCategory,
  CourseDTO,
  DurationBucket,
  MentorDTO,
  PaginatedResponse,
  ProgramDTO,
  ProgramMilestone,
  PublishStatus,
  SkillLevel,
} from '../../../shared/types/domain';
import type {
  CourseFilter,
  CourseRepository,
  ListQuery,
  MentorRepository,
  ProgramRepository,
} from '../interfaces';
import { buildPaginationMeta, buildWhereClause, safeJsonParse } from './helpers';

interface CourseRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: CourseCategory;
  level: SkillLevel;
  instructor_id: string | null;
  instructor_name: string;
  instructor_initials: string;
  instructor_role: string;
  duration_label: string;
  duration_bucket: DurationBucket;
  lessons_label: string;
  original_price_inr: number | null;
  price_inr: number;
  is_free: number;
  is_new: number;
  rating: number;
  review_count: string;
  popularity_rank: number;
  image_url: string;
  syllabus_json: string;
  outcomes_json: string;
  level_code?: string;
  audience?: 'students' | 'professionals';
  target_audience?: string;
  weekly_schedule?: string;
  format_label?: string;
  price_unit?: string;
  modules_count?: number;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

function mapCourse(row: CourseRow): CourseDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    level: row.level,
    instructorId: row.instructor_id,
    instructorName: row.instructor_name,
    instructorInitials: row.instructor_initials,
    instructorRole: row.instructor_role,
    durationLabel: row.duration_label,
    durationBucket: row.duration_bucket,
    lessonsLabel: row.lessons_label,
    originalPriceInr: row.original_price_inr,
    priceInr: row.price_inr,
    isFree: row.is_free === 1,
    isNew: row.is_new === 1,
    rating: row.rating,
    reviewCount: row.review_count,
    popularityRank: row.popularity_rank,
    imageUrl: row.image_url,
    syllabus: safeJsonParse<string[]>(row.syllabus_json, []),
    outcomes: safeJsonParse<string[]>(row.outcomes_json, []),
    levelCode: row.level_code ?? 'LEVEL_1',
    audience: row.audience ?? 'students',
    targetAudience: row.target_audience ?? 'Students & Beginners',
    weeklySchedule: row.weekly_schedule ?? '3 Sessions / Week',
    formatLabel: row.format_label ?? '1-on-1 & Small Cohorts',
    priceUnit: row.price_unit ?? '/ mo',
    modulesCount: row.modules_count ?? 42,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteCourseRepository implements CourseRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): CourseDTO | null {
    const row = this.db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as
      CourseRow | undefined;
    return row ? mapCourse(row) : null;
  }

  findBySlug(slug: string): CourseDTO | null {
    const row = this.db.prepare('SELECT * FROM courses WHERE slug = ?').get(slug) as
      CourseRow | undefined;
    return row ? mapCourse(row) : null;
  }

  list(filter: CourseFilter): PaginatedResponse<CourseDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.status && filter.status !== 'all') {
      conditions.push('status = ?');
      params.push(filter.status);
    }
    if (filter.category) {
      const cats = filter.category
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (cats.length > 0) {
        conditions.push(`category IN (${cats.map(() => '?').join(',')})`);
        params.push(...cats);
      }
    }
    if (filter.level) {
      const lvls = filter.level
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (lvls.length > 0) {
        conditions.push(`level IN (${lvls.map(() => '?').join(',')})`);
        params.push(...lvls);
      }
    }
    if (filter.durationBucket && filter.durationBucket !== 'all') {
      conditions.push('duration_bucket = ?');
      params.push(filter.durationBucket);
    }
    if (filter.minRating !== undefined) {
      conditions.push('rating >= ?');
      params.push(filter.minRating);
    }
    if (filter.instructorId) {
      conditions.push('instructor_id = ?');
      params.push(filter.instructorId);
    }
    if (filter.audience && filter.audience !== 'all') {
      conditions.push('audience = ?');
      params.push(filter.audience);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(title) LIKE ? OR lower(description) LIKE ? OR lower(category) LIKE ? OR lower(instructor_name) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM courses ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    let orderClause = 'popularity_rank ASC, created_at DESC';
    if (filter.sort === 'rating') orderClause = 'rating DESC, popularity_rank ASC';
    else if (filter.sort === 'newest') orderClause = 'is_new DESC, created_at DESC';
    else if (filter.sort === 'price-asc') orderClause = 'price_inr ASC, popularity_rank ASC';
    else if (filter.sort === 'title')
      orderClause = `title ${filter.order === 'desc' ? 'DESC' : 'ASC'}`;

    const rows = this.db
      .prepare(`SELECT * FROM courses ${whereSql} ORDER BY ${orderClause} LIMIT ? OFFSET ?`)
      .all(...params, meta.limit, offset) as CourseRow[];

    return { data: rows.map(mapCourse), meta };
  }

  create(input: Omit<CourseDTO, 'createdAt' | 'updatedAt'>): CourseDTO {
    this.db
      .prepare(
        `INSERT INTO courses (
          id, slug, title, description, category, level, instructor_id,
          instructor_name, instructor_initials, instructor_role, duration_label,
          duration_bucket, lessons_label, original_price_inr, price_inr,
          is_free, is_new, rating, review_count, popularity_rank,
          image_url, syllabus_json, outcomes_json, level_code, audience,
          target_audience, weekly_schedule, format_label, price_unit, modules_count, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.slug,
        input.title,
        input.description,
        input.category,
        input.level,
        input.instructorId,
        input.instructorName,
        input.instructorInitials,
        input.instructorRole,
        input.durationLabel,
        input.durationBucket,
        input.lessonsLabel,
        input.originalPriceInr,
        input.priceInr,
        input.isFree ? 1 : 0,
        input.isNew ? 1 : 0,
        input.rating,
        input.reviewCount,
        input.popularityRank,
        input.imageUrl,
        JSON.stringify(input.syllabus),
        JSON.stringify(input.outcomes),
        input.levelCode ?? 'LEVEL_1',
        input.audience ?? 'students',
        input.targetAudience ?? 'Students & Beginners',
        input.weeklySchedule ?? '3 Sessions / Week',
        input.formatLabel ?? '1-on-1 & Small Cohorts',
        input.priceUnit ?? '/ mo',
        input.modulesCount ?? 42,
        input.status
      );

    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create course');
    return created;
  }

  update(
    id: string,
    patch: Partial<Omit<CourseDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): CourseDTO | null {
    const sets: string[] = [];
    const params: unknown[] = [];
    const map: Record<string, [string, (v: unknown) => unknown]> = {
      slug: ['slug', (v) => v],
      title: ['title', (v) => v],
      description: ['description', (v) => v],
      category: ['category', (v) => v],
      level: ['level', (v) => v],
      instructorId: ['instructor_id', (v) => v],
      instructorName: ['instructor_name', (v) => v],
      instructorInitials: ['instructor_initials', (v) => v],
      instructorRole: ['instructor_role', (v) => v],
      durationLabel: ['duration_label', (v) => v],
      durationBucket: ['duration_bucket', (v) => v],
      lessonsLabel: ['lessons_label', (v) => v],
      originalPriceInr: ['original_price_inr', (v) => v],
      priceInr: ['price_inr', (v) => v],
      isFree: ['is_free', (v) => (v ? 1 : 0)],
      isNew: ['is_new', (v) => (v ? 1 : 0)],
      rating: ['rating', (v) => v],
      reviewCount: ['review_count', (v) => v],
      popularityRank: ['popularity_rank', (v) => v],
      imageUrl: ['image_url', (v) => v],
      syllabus: ['syllabus_json', (v) => JSON.stringify(v)],
      outcomes: ['outcomes_json', (v) => JSON.stringify(v)],
      levelCode: ['level_code', (v) => v],
      audience: ['audience', (v) => v],
      targetAudience: ['target_audience', (v) => v],
      weeklySchedule: ['weekly_schedule', (v) => v],
      formatLabel: ['format_label', (v) => v],
      priceUnit: ['price_unit', (v) => v],
      modulesCount: ['modules_count', (v) => v],
      status: ['status', (v) => v],
    };

    for (const [key, val] of Object.entries(patch)) {
      const mapping = map[key];
      if (mapping && val !== undefined) {
        sets.push(`${mapping[0]} = ?`);
        params.push(mapping[1](val));
      }
    }

    if (sets.length === 0) return this.findById(id);
    sets.push("updated_at = datetime('now')");
    params.push(id);

    this.db.prepare(`UPDATE courses SET ${sets.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const res = this.db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    return res.changes > 0;
  }

  countActive(): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS cnt FROM courses WHERE status = 'published'")
      .get() as { cnt: number };
    return row.cnt;
  }

  countByCategory(): { category: string; count: number }[] {
    return this.db
      .prepare(
        "SELECT category, COUNT(*) AS count FROM courses WHERE status = 'published' GROUP BY category ORDER BY count DESC"
      )
      .all() as { category: string; count: number }[];
  }
}

interface ProgramRow {
  id: string;
  slug: string;
  badge: string;
  level_tag: string;
  title: string;
  summary: string;
  duration: string;
  level: string;
  curriculum_summary: string;
  footer_note: string;
  category_filter: CourseCategory;
  image_url: string;
  accent_theme: ProgramDTO['accentTheme'];
  wide_card: number;
  milestones_json: string;
  deliverables_json: string;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

function mapProgram(row: ProgramRow): ProgramDTO {
  return {
    id: row.id,
    slug: row.slug,
    badge: row.badge,
    levelTag: row.level_tag,
    title: row.title,
    summary: row.summary,
    duration: row.duration,
    level: row.level,
    curriculumSummary: row.curriculum_summary,
    footerNote: row.footer_note,
    categoryFilter: row.category_filter,
    imageUrl: row.image_url,
    accentTheme: row.accent_theme,
    wideCard: row.wide_card === 1,
    milestones: safeJsonParse<ProgramMilestone[]>(row.milestones_json, []),
    deliverables: safeJsonParse<string[]>(row.deliverables_json, []),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteProgramRepository implements ProgramRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): ProgramDTO | null {
    const row = this.db.prepare('SELECT * FROM programs WHERE id = ?').get(id) as
      ProgramRow | undefined;
    return row ? mapProgram(row) : null;
  }

  list(
    filter: ListQuery & { status?: 'draft' | 'published' | 'all' }
  ): PaginatedResponse<ProgramDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.status && filter.status !== 'all') {
      conditions.push('status = ?');
      params.push(filter.status);
    }
    if (filter.search?.trim()) {
      conditions.push('(lower(title) LIKE ? OR lower(summary) LIKE ? OR lower(badge) LIKE ?)');
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM programs ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(`SELECT * FROM programs ${whereSql} ORDER BY created_at ASC LIMIT ? OFFSET ?`)
      .all(...params, meta.limit, offset) as ProgramRow[];

    return { data: rows.map(mapProgram), meta };
  }

  create(input: Omit<ProgramDTO, 'createdAt' | 'updatedAt'>): ProgramDTO {
    this.db
      .prepare(
        `INSERT INTO programs (
          id, slug, badge, level_tag, title, summary, duration, level,
          curriculum_summary, footer_note, category_filter, image_url,
          accent_theme, wide_card, milestones_json, deliverables_json, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.slug,
        input.badge,
        input.levelTag,
        input.title,
        input.summary,
        input.duration,
        input.level,
        input.curriculumSummary,
        input.footerNote,
        input.categoryFilter,
        input.imageUrl,
        input.accentTheme,
        input.wideCard ? 1 : 0,
        JSON.stringify(input.milestones),
        JSON.stringify(input.deliverables),
        input.status
      );

    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create program');
    return created;
  }

  update(
    id: string,
    patch: Partial<Omit<ProgramDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): ProgramDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    const merged: ProgramDTO = { ...existing, ...patch };
    this.db
      .prepare(
        `UPDATE programs SET
          slug = ?, badge = ?, level_tag = ?, title = ?, summary = ?,
          duration = ?, level = ?, curriculum_summary = ?, footer_note = ?,
          category_filter = ?, image_url = ?, accent_theme = ?, wide_card = ?,
          milestones_json = ?, deliverables_json = ?, status = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        merged.slug,
        merged.badge,
        merged.levelTag,
        merged.title,
        merged.summary,
        merged.duration,
        merged.level,
        merged.curriculumSummary,
        merged.footerNote,
        merged.categoryFilter,
        merged.imageUrl,
        merged.accentTheme,
        merged.wideCard ? 1 : 0,
        JSON.stringify(merged.milestones),
        JSON.stringify(merged.deliverables),
        merged.status,
        id
      );
    return this.findById(id);
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM programs WHERE id = ?').run(id).changes > 0;
  }
}

interface MentorRow {
  id: string;
  user_id: string | null;
  name: string;
  initials: string;
  badge: string;
  role: string;
  bio: string;
  core_skills: string;
  experience_years: string;
  students_mentored: string;
  office_hours: string;
  accent_tone: MentorDTO['accentTone'];
  featured: number;
  created_at: string;
  updated_at: string;
}

function mapMentor(row: MentorRow): MentorDTO {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    initials: row.initials,
    badge: row.badge,
    role: row.role,
    bio: row.bio,
    coreSkills: row.core_skills,
    experienceYears: row.experience_years,
    studentsMentored: row.students_mentored,
    officeHours: row.office_hours,
    accentTone: row.accent_tone,
    featured: row.featured === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteMentorRepository implements MentorRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): MentorDTO | null {
    const row = this.db.prepare('SELECT * FROM mentors WHERE id = ?').get(id) as
      MentorRow | undefined;
    return row ? mapMentor(row) : null;
  }

  list(filter: ListQuery & { featured?: boolean }): PaginatedResponse<MentorDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.featured !== undefined) {
      conditions.push('featured = ?');
      params.push(filter.featured ? 1 : 0);
    }
    if (filter.search?.trim()) {
      conditions.push(
        '(lower(name) LIKE ? OR lower(role) LIKE ? OR lower(core_skills) LIKE ?)'
      );
      const term = `%${filter.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM mentors ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(filter.page, filter.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const rows = this.db
      .prepare(
        `SELECT * FROM mentors ${whereSql} ORDER BY featured DESC, created_at ASC LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as MentorRow[];

    return { data: rows.map(mapMentor), meta };
  }

  create(input: Omit<MentorDTO, 'createdAt' | 'updatedAt'>): MentorDTO {
    this.db
      .prepare(
        `INSERT INTO mentors (
          id, user_id, name, initials, badge, role, bio, core_skills,
          experience_years, students_mentored, office_hours, accent_tone, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.userId,
        input.name,
        input.initials,
        input.badge,
        input.role,
        input.bio,
        input.coreSkills,
        input.experienceYears,
        input.studentsMentored,
        input.officeHours,
        input.accentTone,
        input.featured ? 1 : 0
      );

    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to create mentor');
    return created;
  }

  update(
    id: string,
    patch: Partial<Omit<MentorDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): MentorDTO | null {
    const existing = this.findById(id);
    if (!existing) return null;
    const merged: MentorDTO = { ...existing, ...patch };
    this.db
      .prepare(
        `UPDATE mentors SET
          user_id = ?, name = ?, initials = ?, badge = ?, role = ?, bio = ?,
          core_skills = ?, experience_years = ?, students_mentored = ?,
          office_hours = ?, accent_tone = ?, featured = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        merged.userId,
        merged.name,
        merged.initials,
        merged.badge,
        merged.role,
        merged.bio,
        merged.coreSkills,
        merged.experienceYears,
        merged.studentsMentored,
        merged.officeHours,
        merged.accentTone,
        merged.featured ? 1 : 0,
        id
      );
    return this.findById(id);
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM mentors WHERE id = ?').run(id).changes > 0;
  }
}
