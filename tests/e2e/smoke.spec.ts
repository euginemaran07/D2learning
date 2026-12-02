import { expect, test } from '@playwright/test';

test.describe('D2 Learning Root Academy E2E Smoke', () => {
  test('anonymous browsing, all 3 role portal logins, and student counseling persistence', async ({
    page,
  }) => {
    // 1. Public Home & Courses navigation
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /with D2 Learning/i })).toBeVisible();

    await page.getByRole('link', { name: /Explore Courses/i }).click();
    await expect(page).toHaveURL(/\/courses/);
    await expect(page.getByRole('heading', { name: /Explore Our Courses/i })).toBeVisible();

    // 2. Unauthenticated visit to /admin redirects to /login?next=...
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);

    // 3. Sign in as Admin -> redirects to /admin
    await page.getByLabel(/Email Address/i).fill('admin@d2learning.in');
    await page.getByLabel(/Password/i).fill('ChangeMeAdmin123!');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText('Admin Console')).toBeVisible();

    await page.getByRole('button', { name: /Courses & Mentors/i }).click();
    await expect(page.getByRole('button', { name: /New Course/i })).toBeVisible();

    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 4. Sign in as Teacher -> redirects to /teacher
    await page.getByLabel(/Email Address/i).fill('arun.teacher@d2learning.in');
    await page.getByLabel(/Password/i).fill('Teacher123!');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/teacher/);
    await expect(page.getByText('Faculty Workspace')).toBeVisible();

    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 5. Sign in as Student -> redirects to /student & books counseling call
    await page.getByLabel(/Email Address/i).fill('rohan.student@d2learning.in');
    await page.getByLabel(/Password/i).fill('Student123!');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/student/);
    await expect(page.getByText('Learner Portal')).toBeVisible();

    await page.getByRole('button', { name: /Book Counseling/i }).click();
    await page.getByLabel(/Discussion Topic/i).fill('E2E Verification Roadmap Check');
    await page.getByRole('button', { name: /Book Slot/i }).click();

    await expect(page.getByText('E2E Verification Roadmap Check')).toBeVisible();

    // Reload and confirm SQLite DB persistence
    await page.reload();
    await expect(page.getByText('E2E Verification Roadmap Check')).toBeVisible();
  });
});
