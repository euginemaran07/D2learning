import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { ZodError } from 'zod';
import type { AppContainer } from './container';
import { optionalAuth, verifyCsrf } from './middleware/auth';
import { createAcademicRouter } from './routes/academicRoutes';
import { createAuthRouter } from './routes/authRoutes';
import { createCatalogRouter } from './routes/catalogRoutes';
import { createEngagementRouter } from './routes/engagementRoutes';
import { createPlatformRouter } from './routes/platformRoutes';
import { AppError } from './utils/errors';

export function createApp(container: AppContainer): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy:
        container.env.NODE_ENV === 'production'
          ? {
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", 'data:', 'blob:'],
                fontSrc: ["'self'", 'data:'],
                connectSrc: ["'self'"],
                workerSrc: ["'self'", 'blob:'],
                objectSrc: ["'none'"],
                frameAncestors: ["'self'"],
              },
            }
          : false,
    })
  );

  const allowedOrigins = container.env.CORS_ORIGIN.split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(compression());
  app.use(cookieParser(container.env.COOKIE_SECRET));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  const globalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: container.env.NODE_ENV === 'production' ? 400 : 2000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Rate limit exceeded. Please slow down.',
      },
    },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', env: container.env.NODE_ENV });
  });

  // Dev-only OpenAPI documentation UI
  if (container.env.NODE_ENV === 'development') {
    const openapiPath = path.resolve(process.cwd(), 'docs', 'openapi.yaml');
    app.get('/api/docs/openapi.yaml', (_req, res) => {
      if (!fs.existsSync(openapiPath)) {
        res
          .status(404)
          .json({ error: { code: 'NOT_FOUND', message: 'OpenAPI spec missing' } });
        return;
      }
      res.type('text/yaml').sendFile(openapiPath);
    });
    app.get('/api/docs', (_req, res) => {
      res.type('text/html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>D2 Learning Root Academy — API Docs</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 920px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.5; }
      h1 { color: #063a23; }
      pre { background: #0f172a; color: #e2e8f0; padding: 1rem; border-radius: 0.75rem; overflow-x: auto; font-size: 0.85rem; }
      a { color: #ea580c; font-weight: 600; }
    </style>
  </head>
  <body>
    <h1>D2 Learning Root Academy API (v1)</h1>
    <p>OpenAPI 3.1 specification: <a href="/api/docs/openapi.yaml">/api/docs/openapi.yaml</a></p>
    <pre id="spec">Loading OpenAPI specification...</pre>
    <script>
      fetch('/api/docs/openapi.yaml').then(r => r.text()).then(t => {
        document.getElementById('spec').textContent = t;
      });
    </script>
  </body>
</html>`);
    });
  }

  // API v1 with rate limiter, optional auth, and double-submit CSRF protection
  const apiV1 = express.Router();
  apiV1.use(globalApiLimiter);
  apiV1.use(optionalAuth(container));
  apiV1.use(verifyCsrf);

  apiV1.use('/auth', createAuthRouter(container));
  apiV1.use('/', createCatalogRouter(container));
  apiV1.use('/', createAcademicRouter(container));
  apiV1.use('/', createEngagementRouter(container));
  apiV1.use('/', createPlatformRouter(container));

  apiV1.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'API endpoint not found' },
    });
  });

  app.use('/api/v1', apiV1);

  // Serve built SPA in production (and when dist/ exists)
  const distDir = path.resolve(process.cwd(), 'dist');
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    app.use(
      express.static(distDir, {
        etag: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) ||
            filePath.includes(`${path.sep}media${path.sep}`) ||
            filePath.includes(`${path.sep}fonts${path.sep}`)
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );

    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
      res.sendFile(indexHtml);
    });
  }

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details !== undefined ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (err instanceof ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: err.issues[0]?.message ?? 'Invalid request parameters',
          details: err.issues,
        },
      });
      return;
    }

    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: string }).code === 'LIMIT_FILE_SIZE'
    ) {
      res.status(413).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Uploaded file exceeds the 10 MB size limit',
        },
      });
      return;
    }

    console.error('[Server Error]', err);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected server error occurred',
      },
    });
  });

  return app;
}
