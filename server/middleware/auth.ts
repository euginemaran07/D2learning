import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../../shared/types/domain';
import type { AppContainer } from '../container';
import { verifyAccessToken, type AccessTokenPayload } from '../utils/crypto';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export const ACCESS_COOKIE = 'd2_access';
export const REFRESH_COOKIE = 'd2_refresh';
export const CSRF_COOKIE = 'd2_csrf';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export function cookieOptions(container: AppContainer, httpOnly: boolean, maxAgeMs?: number) {
  return {
    httpOnly,
    secure: container.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
  };
}

export function authenticate(container: AppContainer) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const token = req.cookies?.[ACCESS_COOKIE] as string | undefined;
    if (!token) {
      next(new UnauthorizedError('Please sign in to continue'));
      return;
    }
    try {
      const payload = verifyAccessToken(token, container.env);
      const user = container.repos.users.findById(payload.sub);
      if (!user || !user.isActive) {
        next(new UnauthorizedError('Account is inactive or no longer exists'));
        return;
      }
      req.user = {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      };
      next();
    } catch {
      next(new UnauthorizedError('Session expired or invalid'));
    }
  };
}

export function optionalAuth(container: AppContainer) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const token = req.cookies?.[ACCESS_COOKIE] as string | undefined;
    if (token) {
      try {
        const payload = verifyAccessToken(token, container.env);
        const user = container.repos.users.findById(payload.sub);
        if (user && user.isActive) {
          req.user = {
            sub: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
          };
        }
      } catch {
        // Ignore invalid optional token
      }
    }
    next();
  };
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError('You do not have access to this portal or resource'));
      return;
    }
    next();
  };
}

export function verifyCsrf(req: Request, _res: Response, next: NextFunction): void {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE] as string | undefined;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken) {
    next(new ForbiddenError('Missing CSRF verification token'));
    return;
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    next(new ForbiddenError('Invalid CSRF verification token'));
    return;
  }

  next();
}
