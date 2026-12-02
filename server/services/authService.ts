import crypto from 'node:crypto';
import type { UserDTO } from '../../shared/types/domain';
import type { AppContainer } from '../container';
import {
  generateRandomToken,
  getInitials,
  hashPassword,
  sha256,
  signAccessToken,
  verifyPassword,
} from '../utils/crypto';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
} from '../utils/errors';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  user: UserDTO;
}

function toUserDto(record: {
  id: string;
  name: string;
  email: string;
  role: UserDTO['role'];
  phone: string | null;
  track: string | null;
  bio: string | null;
  avatarInitials: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}): UserDTO {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    phone: record.phone,
    track: record.track,
    bio: record.bio,
    avatarInitials: record.avatarInitials,
    isActive: record.isActive,
    emailVerified: record.emailVerified,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export class AuthService {
  constructor(private readonly container: AppContainer) {}

  private issueSession(user: UserDTO, existingFamilyId?: string): SessionTokens {
    const accessToken = signAccessToken(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      this.container.env
    );
    const rawRefreshToken = generateRandomToken(32);
    const familyId = existingFamilyId ?? crypto.randomUUID();
    const expiresAt = new Date(
      Date.now() + this.container.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();

    this.container.repos.refreshTokens.create({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash: sha256(rawRefreshToken),
      familyId,
      expiresAt,
    });

    return { accessToken, refreshToken: rawRefreshToken, user };
  }

  async register(
    input: { name: string; email: string; password: string; phone?: string; track?: string },
    ipAddress?: string
  ): Promise<SessionTokens> {
    const existing = this.container.repos.users.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);
    const verificationToken = generateRandomToken(24);
    const user = this.container.repos.users.create({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'student',
      phone: input.phone ?? null,
      track: input.track ?? null,
      bio: null,
      avatarInitials: getInitials(input.name),
      emailVerified: false,
      verificationToken,
    });

    await this.container.services.email.sendVerificationEmail(
      user.email,
      user.name,
      `${this.container.env.APP_URL}/api/v1/auth/verify-email?token=${verificationToken}`
    );

    this.container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: user.id,
      action: 'REGISTER_STUDENT',
      entityType: 'user',
      entityId: user.id,
      metadata: { email: user.email },
      ipAddress: ipAddress ?? null,
    });

    return this.issueSession(user);
  }

  async verifyEmail(token: string): Promise<void> {
    const row = this.container.db
      .prepare('SELECT id FROM users WHERE verification_token = ?')
      .get(token) as { id: string } | undefined;
    if (!row) {
      throw new BadRequestError('Invalid or expired verification token');
    }
    this.container.repos.users.update(row.id, {
      emailVerified: true,
      verificationToken: null,
    });
  }

  async login(
    input: { email: string; password: string },
    ipAddress?: string
  ): Promise<SessionTokens> {
    const user = this.container.repos.users.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new ForbiddenError('This account has been deactivated. Contact an administrator.');
    }

    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      throw new ForbiddenError(
        'Account temporarily locked due to repeated failed login attempts. Try again later.'
      );
    }

    const valid = await verifyPassword(user.passwordHash, input.password);
    if (!valid) {
      const nextAttempts = user.failedLoginAttempts + 1;
      const lockedUntil =
        nextAttempts >= MAX_FAILED_ATTEMPTS
          ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
          : null;

      this.container.repos.users.update(user.id, {
        failedLoginAttempts: nextAttempts,
        lockedUntil,
      });

      this.container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId: user.id,
        action: 'LOGIN_FAILED',
        entityType: 'user',
        entityId: user.id,
        metadata: { attempts: nextAttempts, locked: Boolean(lockedUntil) },
        ipAddress: ipAddress ?? null,
      });

      throw new UnauthorizedError('Invalid email or password');
    }

    this.container.repos.users.update(user.id, {
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    this.container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: user.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'user',
      entityId: user.id,
      metadata: { role: user.role },
      ipAddress: ipAddress ?? null,
    });

    return this.issueSession(toUserDto(user));
  }

  async refresh(rawRefreshToken: string | undefined, ipAddress?: string): Promise<SessionTokens> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('Missing refresh token');
    }

    const tokenHash = sha256(rawRefreshToken);
    const stored = this.container.repos.refreshTokens.findByHash(tokenHash);
    if (!stored) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Reuse detection: if an already-revoked token is replayed, revoke the entire family
    if (stored.revokedAt) {
      this.container.repos.refreshTokens.revokeFamily(stored.familyId);
      this.container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId: stored.userId,
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        entityType: 'refresh_token',
        entityId: stored.id,
        metadata: { familyId: stored.familyId },
        ipAddress: ipAddress ?? null,
      });
      throw new UnauthorizedError('Session invalidated for security. Please sign in again.');
    }

    if (new Date(stored.expiresAt).getTime() <= Date.now()) {
      this.container.repos.refreshTokens.revokeByHash(tokenHash);
      throw new UnauthorizedError('Refresh token expired. Please sign in again.');
    }

    const user = this.container.repos.users.findById(stored.userId);
    if (!user || !user.isActive) {
      this.container.repos.refreshTokens.revokeFamily(stored.familyId);
      throw new UnauthorizedError('Account inactive or not found');
    }

    const nextSession = this.issueSession(toUserDto(user), stored.familyId);
    const nextStored = this.container.repos.refreshTokens.findByHash(
      sha256(nextSession.refreshToken)
    );
    if (nextStored) {
      this.container.repos.refreshTokens.markRotated(stored.id, nextStored.id);
    }

    return nextSession;
  }

  async logout(rawRefreshToken: string | undefined, actorId?: string, ipAddress?: string): Promise<void> {
    if (rawRefreshToken) {
      this.container.repos.refreshTokens.revokeByHash(sha256(rawRefreshToken));
    }
    if (actorId) {
      this.container.repos.auditLogs.log({
        id: crypto.randomUUID(),
        actorId,
        action: 'LOGOUT',
        entityType: 'user',
        entityId: actorId,
        ipAddress: ipAddress ?? null,
      });
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const user = this.container.repos.users.findByEmail(email);
    if (!user || !user.isActive) {
      return;
    }

    const rawToken = generateRandomToken(24);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    this.container.repos.passwordResets.create({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash: sha256(rawToken),
      expiresAt,
    });

    await this.container.services.email.sendPasswordReset(
      user.email,
      user.name,
      `${this.container.env.APP_URL}/reset-password/${rawToken}`
    );
  }

  async resetPassword(token: string, newPassword: string, ipAddress?: string): Promise<void> {
    const record = this.container.repos.passwordResets.findValidByHash(sha256(token));
    if (!record) {
      throw new BadRequestError('Reset link is invalid or has expired');
    }

    const passwordHash = await hashPassword(newPassword);
    this.container.repos.users.update(record.userId, {
      passwordHash,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    this.container.repos.passwordResets.markUsed(record.id);
    this.container.repos.refreshTokens.revokeAllForUser(record.userId);

    this.container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: record.userId,
      action: 'PASSWORD_RESET',
      entityType: 'user',
      entityId: record.userId,
      ipAddress: ipAddress ?? null,
    });
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    ipAddress?: string
  ): Promise<void> {
    const user = this.container.repos.users.findById(userId);
    if (!user) throw new UnauthorizedError('Account not found');

    const valid = await verifyPassword(user.passwordHash, currentPassword);
    if (!valid) {
      throw new BadRequestError('Current password is incorrect');
    }

    const passwordHash = await hashPassword(newPassword);
    this.container.repos.users.update(userId, { passwordHash });
    this.container.repos.refreshTokens.revokeAllForUser(userId);

    this.container.repos.auditLogs.log({
      id: crypto.randomUUID(),
      actorId: userId,
      action: 'PASSWORD_CHANGED',
      entityType: 'user',
      entityId: userId,
      ipAddress: ipAddress ?? null,
    });
  }
}
