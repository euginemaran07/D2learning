import type Database from 'better-sqlite3';
import type { PaginatedResponse, UserDTO, UserRole } from '../../../shared/types/domain';
import type {
  ListQuery,
  PasswordResetRecord,
  PasswordResetRepository,
  RefreshTokenRecord,
  RefreshTokenRepository,
  UserRecord,
  UserRepository,
} from '../interfaces';
import { buildPaginationMeta, buildWhereClause } from './helpers';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  phone: string | null;
  track: string | null;
  bio: string | null;
  avatar_initials: string;
  is_active: number;
  email_verified: number;
  verification_token: string | null;
  failed_login_attempts: number;
  locked_until: string | null;
  created_at: string;
  updated_at: string;
}

function mapUserDto(row: UserRow): UserDTO {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    track: row.track,
    bio: row.bio,
    avatarInitials: row.avatar_initials,
    isActive: row.is_active === 1,
    emailVerified: row.email_verified === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapUserRecord(row: UserRow): UserRecord {
  return {
    ...mapUserDto(row),
    passwordHash: row.password_hash,
    verificationToken: row.verification_token,
    failedLoginAttempts: row.failed_login_attempts,
    lockedUntil: row.locked_until,
  };
}

export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: Database.Database) {}

  findById(id: string): UserRecord | null {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as
      | UserRow
      | undefined;
    return row ? mapUserRecord(row) : null;
  }

  findByEmail(email: string): UserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM users WHERE lower(email) = lower(?)')
      .get(email.trim()) as UserRow | undefined;
    return row ? mapUserRecord(row) : null;
  }

  list(
    query: ListQuery & { role?: UserRole; isActive?: boolean }
  ): PaginatedResponse<UserDTO> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (query.role) {
      conditions.push('role = ?');
      params.push(query.role);
    }
    if (query.isActive !== undefined) {
      conditions.push('is_active = ?');
      params.push(query.isActive ? 1 : 0);
    }
    if (query.search?.trim()) {
      conditions.push('(lower(name) LIKE ? OR lower(email) LIKE ?)');
      const term = `%${query.search.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    const { whereSql } = buildWhereClause(conditions, params);
    const totalRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM users ${whereSql}`)
      .get(...params) as { cnt: number };
    const meta = buildPaginationMeta(query.page, query.limit, totalRow.cnt);
    const offset = (meta.page - 1) * meta.limit;

    const sortColumn =
      query.sort === 'name'
        ? 'name'
        : query.sort === 'role'
        ? 'role'
        : 'created_at';
    const orderDir = query.order === 'asc' ? 'ASC' : 'DESC';

    const rows = this.db
      .prepare(
        `SELECT * FROM users ${whereSql} ORDER BY ${sortColumn} ${orderDir} LIMIT ? OFFSET ?`
      )
      .all(...params, meta.limit, offset) as UserRow[];

    return { data: rows.map(mapUserDto), meta };
  }

  create(input: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    phone?: string | null;
    track?: string | null;
    bio?: string | null;
    avatarInitials: string;
    emailVerified?: boolean;
    verificationToken?: string | null;
  }): UserDTO {
    this.db
      .prepare(
        `INSERT INTO users (
          id, name, email, password_hash, role, phone, track, bio,
          avatar_initials, is_active, email_verified, verification_token
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
      )
      .run(
        input.id,
        input.name.trim(),
        input.email.trim().toLowerCase(),
        input.passwordHash,
        input.role,
        input.phone ?? null,
        input.track ?? null,
        input.bio ?? null,
        input.avatarInitials,
        input.emailVerified ? 1 : 0,
        input.verificationToken ?? null
      );

    const created = this.findById(input.id);
    if (!created) throw new Error('Failed to load created user');
    return mapUserDto(
      this.db.prepare('SELECT * FROM users WHERE id = ?').get(input.id) as UserRow
    );
  }

  update(
    id: string,
    patch: Partial<{
      name: string;
      role: UserRole;
      phone: string | null;
      track: string | null;
      bio: string | null;
      avatarInitials: string;
      isActive: boolean;
      emailVerified: boolean;
      verificationToken: string | null;
      passwordHash: string;
      failedLoginAttempts: number;
      lockedUntil: string | null;
    }>
  ): UserDTO | null {
    const sets: string[] = [];
    const params: unknown[] = [];

    if (patch.name !== undefined) {
      sets.push('name = ?');
      params.push(patch.name.trim());
    }
    if (patch.role !== undefined) {
      sets.push('role = ?');
      params.push(patch.role);
    }
    if (patch.phone !== undefined) {
      sets.push('phone = ?');
      params.push(patch.phone);
    }
    if (patch.track !== undefined) {
      sets.push('track = ?');
      params.push(patch.track);
    }
    if (patch.bio !== undefined) {
      sets.push('bio = ?');
      params.push(patch.bio);
    }
    if (patch.avatarInitials !== undefined) {
      sets.push('avatar_initials = ?');
      params.push(patch.avatarInitials);
    }
    if (patch.isActive !== undefined) {
      sets.push('is_active = ?');
      params.push(patch.isActive ? 1 : 0);
    }
    if (patch.emailVerified !== undefined) {
      sets.push('email_verified = ?');
      params.push(patch.emailVerified ? 1 : 0);
    }
    if (patch.verificationToken !== undefined) {
      sets.push('verification_token = ?');
      params.push(patch.verificationToken);
    }
    if (patch.passwordHash !== undefined) {
      sets.push('password_hash = ?');
      params.push(patch.passwordHash);
    }
    if (patch.failedLoginAttempts !== undefined) {
      sets.push('failed_login_attempts = ?');
      params.push(patch.failedLoginAttempts);
    }
    if (patch.lockedUntil !== undefined) {
      sets.push('locked_until = ?');
      params.push(patch.lockedUntil);
    }

    if (sets.length === 0) {
      const existing = this.db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(id) as UserRow | undefined;
      return existing ? mapUserDto(existing) : null;
    }

    sets.push("updated_at = datetime('now')");
    params.push(id);
    this.db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);

    const updated = this.db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;
    return updated ? mapUserDto(updated) : null;
  }

  countByRole(): Record<UserRole, number> {
    const rows = this.db
      .prepare('SELECT role, COUNT(*) AS cnt FROM users WHERE is_active = 1 GROUP BY role')
      .all() as { role: UserRole; cnt: number }[];
    const counts: Record<UserRole, number> = { admin: 0, teacher: 0, student: 0 };
    for (const r of rows) counts[r.role] = r.cnt;
    return counts;
  }
}

export class SqliteRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly db: Database.Database) {}

  create(input: Omit<RefreshTokenRecord, 'createdAt' | 'revokedAt' | 'replacedById'>): void {
    this.db
      .prepare(
        `INSERT INTO refresh_tokens (id, user_id, token_hash, family_id, expires_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(input.id, input.userId, input.tokenHash, input.familyId, input.expiresAt);
  }

  findByHash(tokenHash: string): RefreshTokenRecord | null {
    const row = this.db
      .prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?')
      .get(tokenHash) as
      | {
          id: string;
          user_id: string;
          token_hash: string;
          family_id: string;
          expires_at: string;
          revoked_at: string | null;
          replaced_by_id: string | null;
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      userId: row.user_id,
      tokenHash: row.token_hash,
      familyId: row.family_id,
      expiresAt: row.expires_at,
      revokedAt: row.revoked_at,
      replacedById: row.replaced_by_id,
      createdAt: row.created_at,
    };
  }

  markRotated(id: string, replacedById: string): void {
    this.db
      .prepare(
        "UPDATE refresh_tokens SET revoked_at = datetime('now'), replaced_by_id = ? WHERE id = ?"
      )
      .run(replacedById, id);
  }

  revokeByHash(tokenHash: string): void {
    this.db
      .prepare("UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE token_hash = ?")
      .run(tokenHash);
  }

  revokeFamily(familyId: string): void {
    this.db
      .prepare(
        "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE family_id = ? AND revoked_at IS NULL"
      )
      .run(familyId);
  }

  revokeAllForUser(userId: string): void {
    this.db
      .prepare(
        "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL"
      )
      .run(userId);
  }
}

export class SqlitePasswordResetRepository implements PasswordResetRepository {
  constructor(private readonly db: Database.Database) {}

  create(input: { id: string; userId: string; tokenHash: string; expiresAt: string }): void {
    this.db
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(input.id, input.userId, input.tokenHash, input.expiresAt);
  }

  findValidByHash(tokenHash: string): PasswordResetRecord | null {
    const row = this.db
      .prepare(
        `SELECT * FROM password_reset_tokens
         WHERE token_hash = ? AND used_at IS NULL AND expires_at > datetime('now')`
      )
      .get(tokenHash) as
      | {
          id: string;
          user_id: string;
          token_hash: string;
          expires_at: string;
          used_at: string | null;
          created_at: string;
        }
      | undefined;

    if (!row) return null;
    return {
      id: row.id,
      userId: row.user_id,
      tokenHash: row.token_hash,
      expiresAt: row.expires_at,
      usedAt: row.used_at,
      createdAt: row.created_at,
    };
  }

  markUsed(id: string): void {
    this.db
      .prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?")
      .run(id);
  }
}
