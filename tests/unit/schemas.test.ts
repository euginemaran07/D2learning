import { describe, expect, it } from 'vitest';
import {
  counselingCreateSchema,
  courseCreateSchema,
  loginSchema,
  paginationQuerySchema,
  registerSchema,
} from '../../shared/schemas';

describe('shared zod schemas', () => {
  it('validates login emails and non-empty passwords', () => {
    expect(
      loginSchema.safeParse({ email: 'student@d2learning.in', password: 'secret' }).success
    ).toBe(true);
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success).toBe(
      false
    );
    expect(
      loginSchema.safeParse({ email: 'student@d2learning.in', password: '' }).success
    ).toBe(false);
  });

  it('enforces strong password rules on student registration', () => {
    expect(
      registerSchema.safeParse({
        name: 'Rohan Iyer',
        email: 'rohan@example.com',
        password: 'weak',
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Rohan Iyer',
        email: 'rohan@example.com',
        password: 'alllowercase1',
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Rohan Iyer',
        email: 'rohan@example.com',
        password: 'StrongPassword1',
      }).success
    ).toBe(true);
  });

  it('restricts course slugs to URL-safe lowercase hyphenated strings', () => {
    const valid = courseCreateSchema.safeParse({
      title: 'Systems Programming',
      slug: 'systems-programming',
      description: 'Learn Linux systems programming, sockets, and profiling.',
      category: 'Programming & Dev',
      level: 'Intermediate',
      instructorName: 'Arun Kumar',
      instructorRole: 'Staff Engineer',
      durationLabel: '8 Weeks',
      durationBucket: '1-3 Months',
      lessonsLabel: '24 Lessons',
      priceInr: 4999,
      imageUrl: '/media/course_fullstack_ai',
      syllabus: ['Memory & Pointers'],
      outcomes: ['Build a TCP proxy'],
    });
    expect(valid.success).toBe(true);

    const badSlug = courseCreateSchema.safeParse({
      ...(valid.success ? valid.data : {}),
      slug: 'Invalid Slug!',
    });
    expect(badSlug.success).toBe(false);
  });

  it('clamps pagination query limits and rejects negative pages', () => {
    const ok = paginationQuerySchema.parse({ page: '2', limit: '25' });
    expect(ok).toEqual({ page: 2, limit: 25 });
    expect(paginationQuerySchema.safeParse({ page: 0, limit: 10 }).success).toBe(false);
    expect(paginationQuerySchema.safeParse({ page: 1, limit: 500 }).success).toBe(false);
  });

  it('validates counseling booking payloads', () => {
    expect(
      counselingCreateSchema.safeParse({
        fullName: 'A',
        phone: '123',
        track: 'AI',
        preferredSlot: 'Morning',
      }).success
    ).toBe(false);
    expect(
      counselingCreateSchema.safeParse({
        fullName: 'Ananya Verma',
        phone: '+91 9876543210',
        track: 'Data Science & AI',
        preferredSlot: 'Weekday Morning (10 AM - 12 PM)',
      }).success
    ).toBe(true);
  });
});
