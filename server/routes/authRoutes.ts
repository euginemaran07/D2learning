import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../../shared/schemas';
import type { AppContainer } from '../container';
import {
  ACCESS_COOKIE,
  CSRF_COOKIE,
  REFRESH_COOKIE,
  authenticate,
  cookieOptions,
} from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AuthService } from '../services/authService';
import { generateRandomToken, getInitials } from '../utils/crypto';
import { UnauthorizedError } from '../utils/errors';

export function createAuthRouter(container: AppContainer): Router {
  const router = Router();
  const authService = new AuthService(container);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: container.env.NODE_ENV === 'production' ? 20 : 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many authentication attempts. Please wait a few minutes.',
      },
    },
  });

  function setSessionCookies(
    res: import('express').Response,
    accessToken: string,
    refreshToken: string
  ) {
    const refreshMaxAgeMs =
      container.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000;
    res.cookie(ACCESS_COOKIE, accessToken, cookieOptions(container, true, 15 * 60 * 1000));
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(container, true, refreshMaxAgeMs));
    const csrfToken = generateRandomToken(24);
    res.cookie(CSRF_COOKIE, csrfToken, cookieOptions(container, false, refreshMaxAgeMs));
    return csrfToken;
  }

  function clearSessionCookies(res: import('express').Response) {
    res.clearCookie(ACCESS_COOKIE, { path: '/' });
    res.clearCookie(REFRESH_COOKIE, { path: '/' });
  }

  router.get('/csrf', (req, res) => {
    const existing = req.cookies?.[CSRF_COOKIE] as string | undefined;
    const token = existing || generateRandomToken(24);
    if (!existing) {
      res.cookie(CSRF_COOKIE, token, cookieOptions(container, false));
    }
    res.json({ csrfToken: token });
  });

  router.get('/session', async (req, res) => {
    if (req.user) {
      const user = container.repos.users.findById(req.user.sub);
      if (user && user.isActive) {
        const {
          passwordHash: _p,
          verificationToken: _v,
          failedLoginAttempts: _f,
          lockedUntil: _l,
          ...dto
        } = user;
        res.json({ user: dto });
        return;
      }
    }

    const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (rawRefresh) {
      try {
        const session = await authService.refresh(rawRefresh, req.ip);
        setSessionCookies(res, session.accessToken, session.refreshToken);
        res.json({ user: session.user });
        return;
      } catch {
        clearSessionCookies(res);
      }
    }

    res.json({ user: null });
  });

  router.get('/me', authenticate(container), (req, res) => {
    const user = container.repos.users.findById(req.user!.sub);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    const {
      passwordHash: _p,
      verificationToken: _v,
      failedLoginAttempts: _f,
      lockedUntil: _l,
      ...dto
    } = user;
    res.json({ user: dto });
  });

  router.post(
    '/register',
    authLimiter,
    validateBody(registerSchema),
    async (req, res, next) => {
      try {
        const session = await authService.register(req.body, req.ip);
        const csrfToken = setSessionCookies(res, session.accessToken, session.refreshToken);
        res.status(201).json({ user: session.user, csrfToken });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/verify-email', async (req, res, next) => {
    try {
      const token = typeof req.query.token === 'string' ? req.query.token : '';
      await authService.verifyEmail(token);
      res.json({ message: 'Email verified successfully' });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/login',
    authLimiter,
    validateBody(loginSchema),
    async (req, res, next) => {
      try {
        const session = await authService.login(req.body, req.ip);
        const csrfToken = setSessionCookies(res, session.accessToken, session.refreshToken);
        res.json({ user: session.user, csrfToken });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post('/refresh', async (req, res, next) => {
    try {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
      const session = await authService.refresh(rawRefresh, req.ip);
      const csrfToken = setSessionCookies(res, session.accessToken, session.refreshToken);
      res.json({ user: session.user, csrfToken });
    } catch (err) {
      clearSessionCookies(res);
      next(err);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
      await authService.logout(rawRefresh, req.user?.sub, req.ip);
      clearSessionCookies(res);
      res.json({ message: 'Signed out' });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/forgot-password',
    authLimiter,
    validateBody(forgotPasswordSchema),
    async (req, res, next) => {
      try {
        await authService.forgotPassword(req.body.email);
        res.json({
          message:
            'If an account exists for that email, a password reset link has been sent.',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/reset-password',
    authLimiter,
    validateBody(resetPasswordSchema),
    async (req, res, next) => {
      try {
        await authService.resetPassword(req.body.token, req.body.password, req.ip);
        res.json({ message: 'Password has been reset. You may now sign in.' });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/change-password',
    authenticate(container),
    validateBody(changePasswordSchema),
    async (req, res, next) => {
      try {
        await authService.changePassword(
          req.user!.sub,
          req.body.currentPassword,
          req.body.newPassword,
          req.ip
        );
        clearSessionCookies(res);
        res.json({ message: 'Password updated. Please sign in again.' });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/profile',
    authenticate(container),
    validateBody(updateProfileSchema),
    (req, res) => {
      const updated = container.repos.users.update(req.user!.sub, {
        name: req.body.name,
        phone: req.body.phone ?? null,
        track: req.body.track ?? null,
        bio: req.body.bio ?? null,
        avatarInitials: getInitials(req.body.name),
      });
      res.json({ user: updated });
    }
  );

  return router;
}
