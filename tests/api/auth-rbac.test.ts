import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AppEnv } from '../../server/config/env';
import { createApp } from '../../server/app';
import { createContainer, type AppContainer } from '../../server/container';
import { createDbConnection } from '../../server/db/connection';
import { runMigrations } from '../../server/db/migrate';
import { seedDatabase } from '../../server/db/seed';

const testEnv: AppEnv = {
  NODE_ENV: 'test',
  PORT: 0,
  APP_URL: 'http://localhost:3000',
  CORS_ORIGIN: 'http://localhost:3000',
  DB_PATH: ':memory:',
  UPLOAD_DIR: path.join(os.tmpdir(), `d2-test-uploads-${Date.now()}`),
  JWT_ACCESS_SECRET: 'test-access-secret-minimum-32-chars-ok',
  JWT_REFRESH_SECRET: 'test-refresh-secret-minimum-32-chars-ok',
  JWT_ACCESS_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_DAYS: 7,
  COOKIE_SECRET: 'test-cookie-secret-minimum-32-chars-ok',
  ADMIN_NAME: 'Test Admin',
  ADMIN_EMAIL: 'admin@d2learning.in',
  ADMIN_PASSWORD: 'ChangeMeAdmin123!',
  MENTOR_NAME: 'Arun Kumar',
  MENTOR_EMAIL: 'arun.teacher@d2learning.in',
  MENTOR_PASSWORD: 'Mentor@2026',
  STUDENT_NAME: 'Rohan Mehta',
  STUDENT_EMAIL: 'rohan.student@d2learning.in',
  STUDENT_PASSWORD: 'Student@2026',
  PARENT_NAME: 'Priya Mehta',
  PARENT_EMAIL: 'parent@d2learning.in',
  PARENT_PASSWORD: 'Parent@2026',
  ENABLE_PARENT_PORTAL: true,
};

function extractCookieValue(setCookies: string | string[] | undefined, name: string): string {
  const list = Array.isArray(setCookies) ? setCookies : setCookies ? [setCookies] : [];
  const row = list.find((c) => c.startsWith(`${name}=`));
  if (!row) return '';
  const firstPart = row.split(';')[0] ?? '';
  return decodeURIComponent(firstPart.slice(name.length + 1));
}

async function loginAgent(app: ReturnType<typeof createApp>, email: string, password: string) {
  const agent = request.agent(app);
  const csrfRes = await agent.get('/api/v1/auth/csrf');
  const csrfToken = csrfRes.body.csrfToken as string;

  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrfToken)
    .send({ email, password });

  expect(loginRes.status).toBe(200);
  const nextCsrf =
    (loginRes.body.csrfToken as string | undefined) ||
    extractCookieValue(loginRes.headers['set-cookie'], 'd2_csrf') ||
    csrfToken;

  return { agent, csrfToken: nextCsrf, user: loginRes.body.user };
}

describe('API Auth, CSRF, RBAC & Object Ownership Integration', () => {
  let container: AppContainer;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    const db = createDbConnection(':memory:');
    runMigrations(db);
    await seedDatabase(db, testEnv);
    container = createContainer(db, testEnv);
    app = createApp(container);
  });

  afterAll(() => {
    container.db.close();
  });

  it('rejects mutating requests without CSRF token and allows with valid token', async () => {
    const resNoCsrf = await request(app).post('/api/v1/contact').send({
      fullName: 'Visitor Name',
      email: 'visitor@example.com',
      phone: '+91 9876543210',
      subject: 'Course Inquiry',
      message: 'Tell me about upcoming batch dates.',
      whatsappConsent: true,
    });
    expect(resNoCsrf.status).toBe(403);
    expect(resNoCsrf.body.error.code).toBe('FORBIDDEN');
    expect(resNoCsrf.body.error.message).toMatch(/CSRF/i);

    const agent = request.agent(app);
    const { body } = await agent.get('/api/v1/auth/csrf');
    const resOk = await agent
      .post('/api/v1/contact')
      .set('X-CSRF-Token', body.csrfToken)
      .send({
        fullName: 'Visitor Name',
        email: 'visitor@example.com',
        phone: '+91 9876543210',
        subject: 'Course Inquiry',
        message: 'Tell me about upcoming batch dates.',
        whatsappConsent: true,
      });
    expect(resOk.status).toBe(201);
  });

  it('enforces refresh token rotation and revokes family on token reuse', async () => {
    const { agent, csrfToken } = await loginAgent(
      app,
      'rohan.student@d2learning.in',
      'Student@2026'
    );

    // Grab initial refresh cookie before rotating
    const firstRefresh = await agent
      .post('/api/v1/auth/refresh')
      .set('X-CSRF-Token', csrfToken);
    expect(firstRefresh.status).toBe(200);
    const newCsrf = firstRefresh.body.csrfToken as string;

    // Grab rotated refresh cookie, then send an explicit old cookie replay test
    const login2 = await request(app)
      .post('/api/v1/auth/login')
      .set('Cookie', [`d2_csrf=${csrfToken}`])
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'ananya.student@d2learning.in', password: 'Student@2026' });
    expect(login2.status).toBe(200);

    const setCookies = login2.headers['set-cookie'] as unknown as string[];
    const origRefreshCookie = extractCookieValue(setCookies, 'd2_refresh');
    const origCsrf = extractCookieValue(setCookies, 'd2_csrf');

    // Legitimate rotation 1
    const rot1 = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [`d2_refresh=${origRefreshCookie}`, `d2_csrf=${origCsrf}`])
      .set('X-CSRF-Token', origCsrf);
    expect(rot1.status).toBe(200);

    // Replay of already-rotated token MUST fail and trigger reuse revocation
    const replay = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [`d2_refresh=${origRefreshCookie}`, `d2_csrf=${origCsrf}`])
      .set('X-CSRF-Token', origCsrf);
    expect(replay.status).toBe(401);

    // The newly minted token from rot1 should also now be revoked!
    const rot1Cookies = rot1.headers['set-cookie'] as unknown as string[];
    const rot1Refresh = extractCookieValue(rot1Cookies, 'd2_refresh');
    const rot1Csrf = extractCookieValue(rot1Cookies, 'd2_csrf');
    const afterRevoke = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [`d2_refresh=${rot1Refresh}`, `d2_csrf=${rot1Csrf}`])
      .set('X-CSRF-Token', rot1Csrf);
    expect(afterRevoke.status).toBe(401);
    expect(newCsrf).toBeTruthy();
  });

  it('enforces RBAC and object-level isolation across admin, teacher, and student roles', async () => {
    const admin = await loginAgent(app, 'admin@d2learning.in', 'ChangeMeAdmin123!');
    const teacher1 = await loginAgent(app, 'arun.teacher@d2learning.in', 'Mentor@2026');
    const teacher2 = await loginAgent(app, 'sharma.teacher@d2learning.in', 'Mentor@2026');
    const student = await loginAgent(app, 'rohan.student@d2learning.in', 'Student@2026');

    // Student blocked from admin endpoints
    const studentStatsRes = await student.agent.get('/api/v1/admin/stats');
    expect(studentStatsRes.status).toBe(403);

    // Admin creates a course assigned ONLY to teacher1
    const courseRes = await admin.agent
      .post('/api/v1/courses')
      .set('X-CSRF-Token', admin.csrfToken)
      .send({
        title: 'Distributed Systems Studio',
        slug: 'distributed-systems-studio',
        description: 'Build Raft consensus and fault-tolerant microservices.',
        category: 'Programming & Dev',
        level: 'Advanced',
        instructorId: teacher1.user.id,
        instructorName: teacher1.user.name,
        instructorRole: 'Staff Architect',
        durationLabel: '6 Weeks',
        durationBucket: '1-3 Months',
        lessonsLabel: '18 Lessons',
        priceInr: 6999,
        imageUrl: '/media/course_fullstack_ai',
        syllabus: ['Consensus & Logs'],
        outcomes: ['Implement Raft'],
        status: 'published',
      });
    expect(courseRes.status).toBe(201);
    const courseId = courseRes.body.data.id as string;

    // Teacher2 (not assigned) cannot create assignments for teacher1's course!
    const forbiddenAssign = await teacher2.agent
      .post('/api/v1/assignments')
      .set('X-CSRF-Token', teacher2.csrfToken)
      .send({
        courseId,
        title: 'Unauthorized Task',
        description: 'Should be rejected by object ownership check.',
        dueDate: '2026-08-01',
        maxPoints: 100,
      });
    expect(forbiddenAssign.status).toBe(403);

    // Teacher1 creates assignment + Student enrolls + Admin approves -> Student submits -> Teacher1 grades
    const assignmentRes = await teacher1.agent
      .post('/api/v1/assignments')
      .set('X-CSRF-Token', teacher1.csrfToken)
      .send({
        courseId,
        title: 'Leader Election Lab',
        description: 'Implement randomized election timers and vote RPCs.',
        dueDate: '2026-08-15',
        maxPoints: 100,
      });
    expect(assignmentRes.status).toBe(201);
    const assignmentId = assignmentRes.body.data.id as string;

    const enrollRes = await student.agent
      .post('/api/v1/enrollments')
      .set('X-CSRF-Token', student.csrfToken)
      .send({ courseId });
    expect(enrollRes.status).toBe(201);
    const enrollmentId = enrollRes.body.data.id as string;

    const approveRes = await admin.agent
      .patch(`/api/v1/enrollments/${enrollmentId}`)
      .set('X-CSRF-Token', admin.csrfToken)
      .send({ status: 'approved', paymentStatus: 'paid' });
    expect(approveRes.status).toBe(200);

    const submitRes = await student.agent
      .post(`/api/v1/assignments/${assignmentId}/submissions`)
      .set('X-CSRF-Token', student.csrfToken)
      .send({ contentText: 'https://github.com/student/raft-lab' });
    expect(submitRes.status).toBe(201);
    const submissionId = submitRes.body.data.id as string;

    // Teacher2 cannot grade Teacher1's submission
    const forbiddenGrade = await teacher2.agent
      .patch(`/api/v1/submissions/${submissionId}/grade`)
      .set('X-CSRF-Token', teacher2.csrfToken)
      .send({ score: 50, feedback: 'Wrong owner' });
    expect(forbiddenGrade.status).toBe(403);

    // Teacher1 grades legitimately
    const gradeRes = await teacher1.agent
      .patch(`/api/v1/submissions/${submissionId}/grade`)
      .set('X-CSRF-Token', teacher1.csrfToken)
      .send({ score: 94, feedback: 'Clean term handling and quorum checks.' });
    expect(gradeRes.status).toBe(200);
    expect(gradeRes.body.data.score).toBe(94);
  });
});
