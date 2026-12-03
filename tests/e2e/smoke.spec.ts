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

    // 2. Unauthenticated visit to /admin/dashboard redirects to /admin?next=...
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\?next=%2Fadmin%2Fdashboard/);
    await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();

    // 3. Sign in as Admin -> redirects to /admin/dashboard
    await page.getByLabel(/Email Address/i).fill('admin@d2learning.in');
    await page.getByLabel(/^Password/i).fill('ChangeMeAdmin123!');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('Admin Console')).toBeVisible();

    await page.getByRole('button', { name: /Courses & Mentors/i }).click();
    await expect(page.getByRole('button', { name: /New Course/i })).toBeVisible();

    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 4. Sign in as Teacher/Mentor -> redirects to /mentor/dashboard
    await page.getByLabel(/Email Address/i).fill('arun.teacher@d2learning.in');
    await page.getByLabel(/^Password/i).fill('Mentor@2026');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/mentor\/dashboard/);
    await expect(page.getByText('Faculty Workspace')).toBeVisible();

    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 5. Sign in as Student -> redirects to /student/dashboard & books counseling call
    await page.getByLabel(/Email Address/i).fill('rohan.student@d2learning.in');
    await page.getByLabel(/^Password/i).fill('Student@2026');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);
    await expect(page.getByText('Learner Portal')).toBeVisible();

    await page.getByRole('button', { name: /Book Counseling/i }).click();
    await page.getByLabel(/Discussion Topic/i).fill('E2E Verification Roadmap Check');
    await page.getByRole('button', { name: /Book Slot/i }).click();

    await expect(page.getByText('E2E Verification Roadmap Check')).toBeVisible();

    // Reload and confirm SQLite DB persistence
    await page.reload();
    await expect(page.getByText('E2E Verification Roadmap Check')).toBeVisible();
  });

  test('role-specific login routes enforce roles, noindex, signup link, and dashboard guards', async ({
    page,
  }) => {
    // 1. Public navbar does not link /admin or /mentor
    await page.goto('/');
    const navLinks = await page
      .locator('header a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(navLinks).not.toContain('/admin');
    expect(navLinks).not.toContain('/mentor');

    // 2. /admin shows Admin Login, noindex meta, hides "Create student account", and password toggle works
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Create student account/i })).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

    const adminPasswordInput = page.locator('#login-password');
    await expect(adminPasswordInput).toHaveAttribute('type', 'password');
    await adminPasswordInput.fill('Secret123!');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(adminPasswordInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(adminPasswordInput).toHaveAttribute('type', 'password');
    await expect(page).toHaveURL(/\/admin$/);

    // 3. /mentor shows Mentor Login, noindex meta, and hides "Create student account"
    await page.goto('/mentor');
    await expect(page.getByRole('heading', { name: 'Mentor Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Create student account/i })).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

    // 4. /student shows Student Login, shows "Create student account", and removes noindex
    await page.goto('/student');
    await expect(page.getByRole('heading', { name: 'Student Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Create student account/i })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    // Confirm signup & reset password fields also support show/hide toggle
    await page.goto('/register');
    await expect(page.locator('#reg-password')).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(page.locator('#reg-password')).toHaveAttribute('type', 'text');

    await page.goto('/reset-password/test-token');
    await expect(page.locator('#rp-password')).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(page.locator('#rp-password')).toHaveAttribute('type', 'text');

    // 5. Role mismatch on /admin signs student back out and displays exact error
    await page.goto('/admin');
    await page.getByLabel(/Email Address/i).fill('rohan.student@d2learning.in');
    await page.getByLabel(/^Password/i).fill('Student@2026');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByRole('alert')).toHaveText(
      'This account is not authorised for the admin portal.'
    );
    await expect(page).toHaveURL(/\/admin$/);

    // Confirm student was signed out by verifying /student/dashboard bounces to /student
    await page.goto('/student/dashboard');
    await expect(page).toHaveURL(/\/student\?next=%2Fstudent%2Fdashboard/);

    // 6. Matching student login at /student opens /student/dashboard
    await page.getByLabel(/Email Address/i).fill('rohan.student@d2learning.in');
    await page.getByLabel(/^Password/i).fill('Student@2026');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // 7. Signed-in user visiting /admin, /student, /mentor is redirected to own dashboard
    for (const loginPath of ['/admin', '/student', '/mentor']) {
      await page.goto(loginPath);
      await expect(page).toHaveURL(/\/student\/dashboard/);
    }

    // 8. Signed-in student typing another role's dashboard URL sees 403 Forbidden
    await page.goto('/admin/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Portal Access Restricted' })
    ).toBeVisible();
    await page.goto('/mentor/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Portal Access Restricted' })
    ).toBeVisible();
  });
});
