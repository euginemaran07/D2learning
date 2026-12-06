import { expect, test, type Page } from '@playwright/test';

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel(/Email Address/i).fill(email);
  await page.getByLabel(/^Password/i).fill(password);
  await page.getByRole('button', { name: /Sign In/i }).click();
}

test.describe('D2 Learning Root Academy — Reference Platform E2E', () => {
  test('1. Auth guards, role redirects, 403 cross-role protection & password toggle', async ({
    page,
  }) => {
    // Public homepage loads with D2 Learning Root Academy math branding
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Explore Courses/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Learn the easy way\./i })).toBeVisible();

    // Unauthenticated portal visit redirects to /login?next=...
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin%2Fdashboard/);
    await expect(page.getByRole('heading', { name: 'Sign in to Your Account' })).toBeVisible();

    // Password toggle works on /login
    const pw = page.locator('#login-password');
    await expect(pw).toHaveAttribute('type', 'password');
    await pw.fill('ChangeMeAdmin123!');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(pw).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(pw).toHaveAttribute('type', 'password');

    // Admin login -> /admin/dashboard
    await page.getByLabel(/Email Address/i).fill('admin@d2learning.in');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('SUPER_ADMIN')).toBeVisible();

    // Wrong portal role shows friendly 403
    await page.goto('/teacher/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Portal Access Restricted' })
    ).toBeVisible();
    await expect(page.getByText('403 · Forbidden')).toBeVisible();
  });

  test('2. Admin adds a Students-audience course -> visible on /courses/students', async ({
    page,
  }) => {
    await loginAs(page, 'admin@d2learning.in', 'ChangeMeAdmin123!');
    await expect(page).toHaveURL(/\/admin\/dashboard/);

    await page.goto('/admin/courses?tab=COURSES');
    await page
      .getByRole('button', { name: /Add Course/i })
      .first()
      .click();

    await page.locator('#cm-title').fill('Robotics & Logic Starter');
    await page.locator('#cm-aud').selectOption('students');
    await page
      .locator('#cm-desc')
      .fill('Interactive robotics foundations, sensor logic, and structured problem solving.');
    await page.locator('#cm-topics').fill('Sensors, Logic Gates, Block Loops, Mini Rover');
    await page.getByRole('button', { name: /Create Course/i }).click();

    await expect(page.getByText('Robotics & Logic Starter')).toBeVisible();

    // Verify public catalog page shows the newly created course
    await page.goto('/courses/students');
    await expect(page.getByText('Robotics & Logic Starter')).toBeVisible();
  });

  test('3 & 4. Teacher schedules class & distributes document -> Student sees class & opens Web Viewer without download', async ({
    page,
  }) => {
    // Sign in as Teacher
    await loginAs(page, 'arun.teacher@d2learning.in', 'Mentor@2026');
    await expect(page).toHaveURL(/\/teacher\/dashboard/);
    await expect(page.getByText('Teacher Workspace & Schedule')).toBeVisible();

    // Teacher schedules a class for Rohan Mehta (or roster)
    await page.getByRole('button', { name: /Schedule New Class/i }).click();
    await page.locator('#sched-title').fill('E2E Live React Walkthrough');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Schedule Class/i })
      .click();

    // Verify class appears in Today's Live Classrooms on Teacher Overview
    await expect(page.getByText('E2E Live React Walkthrough').first()).toBeVisible();

    // Teacher clicks "Send" on seeded worksheet and assigns to Rohan Mehta (if not already)
    await page
      .getByRole('button', { name: /^Send$/i })
      .first()
      .click();
    await page.getByRole('dialog').getByText('Rohan Mehta').click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Send Document/i })
      .click();

    // Log out Teacher and sign in as Student Rohan
    await page.getByRole('button', { name: /Logout/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await loginAs(page, 'rohan.student@d2learning.in', 'Student@2026');
    await expect(page).toHaveURL(/\/student\/dashboard/);
    await expect(page.getByText(/Ready to explore, Rohan/i)).toBeVisible();

    // Scheduled class is visible on Student Dashboard under My Classes
    await expect(page.getByText('E2E Live React Walkthrough').first()).toBeVisible();

    // Open "View in Web" for teacher-sent document and confirm watermarked canvas + NO download button
    await page
      .getByRole('button', { name: /View in Web/i })
      .first()
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('canvas')).toBeVisible({ timeout: 15000 });
    await expect(dialog.getByRole('link', { name: /download/i })).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: /download/i })).toHaveCount(0);
  });

  test('5. Parent logs in, views curriculum milestones, switches linked child, and opens Official Receipt', async ({
    page,
  }) => {
    await loginAs(page, 'parent@d2learning.in', 'Parent@2026');
    await expect(page).toHaveURL(/\/parent\/dashboard/);

    await expect(page.getByText(/Accompanying: Rohan Mehta \(D2L-2026-001\)/i)).toBeVisible();
    await expect(page.getByText('What Rohan Mehta is Learning This Week')).toBeVisible();

    // Open Official Receipt modal
    await page.getByRole('button', { name: /View Official Receipt/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/Official Tuition Receipt/i)).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /^Close$/i })
      .first()
      .click();

    // Switch linked student to Ananya Verma
    await page.getByLabel('Switch linked student').selectOption('user-student-ananya');
    await expect(page.getByText(/Accompanying: Ananya Verma \(D2L-2026-002\)/i)).toBeVisible();
    await expect(page.getByText('What Ananya Verma is Learning This Week')).toBeVisible();
  });

  test('6. Mobile 360px responsiveness: zero horizontal overflow and drawer opens', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });

    // Public home at 360px
    await page.goto('/');
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(homeOverflow).toBe(false);

    // Portal at 360px with slide-in drawer
    await loginAs(page, 'admin@d2learning.in', 'ChangeMeAdmin123!');
    await expect(page).toHaveURL(/\/admin\/dashboard/);

    const portalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(portalOverflow).toBe(false);

    await page.getByRole('button', { name: /Open portal navigation/i }).click();
    await expect(page.getByRole('link', { name: /Course Registrations/i })).toBeVisible();
  });

  test('7. Redesigned math public site: 1440px/390px layout, roaming shapes, grouped cards & copy checks', async ({
    page,
  }) => {
    const bannedStrings = [
      'abacus panel',
      'Scramble',
      'Play With Numbers',
      'From our Instagram',
      'Learn More',
      'Ask on WhatsApp',
      '₹500',
      '2 + 2',
    ];

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 844 });

      // Home page checks
      await page.goto('/');
      await expect(page.getByRole('heading', { name: /Learn the easy way\./i })).toBeVisible();
      await expect(page.locator('canvas')).toHaveCount(0);

      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(homeOverflow).toBe(false);

      // Running ticker bar is visible and animated
      const tickerAnim = await page
        .locator('.marquee-track')
        .evaluate((el) => getComputedStyle(el).animationName);
      expect(tickerAnim).toContain('marquee-scroll');

      // Home body text has none of the removed strings
      const homeText = await page.evaluate(() => document.body.innerText);
      for (const s of bannedStrings) {
        expect(homeText).not.toContain(s);
      }

      // Tamil & Hindi sample sections render
      await expect(page.locator('[lang="ta"]').first()).toBeVisible();
      await expect(page.locator('[lang="hi"]').first()).toBeVisible();

      // Courses for Kids page checks (/courses/kids)
      await page.goto('/courses/kids');
      await expect(
        page.getByRole('heading', { name: 'Courses for Kids (Ages 6–15)' })
      ).toBeVisible();
      await expect(page.getByText('Abacus Mastery').first()).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Math', exact: true })).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Languages', exact: true })
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Brain Games', exact: true })
      ).toBeVisible();

      const kidsOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(kidsOverflow).toBe(false);

      // Kids course cards are non-clickable (no links/buttons inside cards)
      await expect(page.locator('article a, article button')).toHaveCount(0);

      const kidsText = await page.evaluate(() => document.body.innerText);
      for (const s of bannedStrings) {
        expect(kidsText).not.toContain(s);
      }
    }

    // Teacher training untouched
    await page.goto('/teacher-training');
    await expect(page.getByText('Teachers & Tutors')).toBeVisible();

    // Demo booking form submits to /api/v1/counseling
    await page.goto('/contact');
    await page.locator('#demo-parent-name').fill('Lakshmi Narayanan');
    await page.locator('#demo-phone').fill('9486092626');
    await page.locator('#demo-child-name').fill('Kavin');
    await page.getByRole('button', { name: /Request Free Demo Class/i }).click();
    await expect(page.getByText(/Thank you, Lakshmi Narayanan!/i)).toBeVisible();
  });

  test('8. Hero Virtual Abacus: bead slide, roving keyboard, responsive rods, light mode & reduced motion', async ({
    page,
  }) => {
    const rodExpectations = [
      { width: 1440, expectedRods: 13 },
      { width: 1024, expectedRods: 13 },
      { width: 768, expectedRods: 9 },
      { width: 390, expectedRods: 7 },
    ];

    for (const { width, expectedRods } of rodExpectations) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');

      const abacusGroup = page.getByRole('group', { name: 'Abacus' });
      await expect(abacusGroup).toBeVisible();
      await expect(abacusGroup.locator('.rod')).toHaveCount(expectedRods);

      // Zero horizontal scroll in the hero (and overall viewport)
      const heroSection = page.locator('section').first();
      const overflowInfo = await heroSection.evaluate((sec) => ({
        heroOverflow: sec.scrollWidth > sec.clientWidth + 1,
        docDelta: document.documentElement.scrollWidth - window.innerWidth,
      }));
      expect(overflowInfo.heroOverflow).toBe(false);
      expect(overflowInfo.docDelta).toBeLessThanOrEqual(width === 1024 ? 2 : 1);

      // No old display box or "Clear" text in hero
      await expect(heroSection.locator('.readout, .num')).toHaveCount(0);
      await expect(heroSection).not.toContainText('Clear');
      await expect(heroSection).not.toContainText('Virtual abacus');
      await expect(heroSection).not.toContainText('Tap a bead');

      // No overlap between left CTAs, abacus, and running ticker bar
      const ctaRect = await page
        .getByRole('link', { name: /Explore Courses/i })
        .first()
        .boundingBox();
      const abacusRect = await abacusGroup.boundingBox();
      const tickerRect = await page
        .getByRole('region', { name: 'Course Highlights' })
        .boundingBox();
      expect(ctaRect).not.toBeNull();
      expect(abacusRect).not.toBeNull();
      expect(tickerRect).not.toBeNull();
      if (ctaRect && abacusRect && tickerRect) {
        const horizDisjoint =
          ctaRect.x + ctaRect.width <= abacusRect.x + 2 ||
          abacusRect.x + abacusRect.width <= ctaRect.x + 2;
        const vertDisjoint =
          ctaRect.y + ctaRect.height <= abacusRect.y + 2 ||
          abacusRect.y + abacusRect.height <= ctaRect.y + 2;
        expect(horizDisjoint || vertDisjoint).toBe(true);
        expect(abacusRect.y + abacusRect.height).toBeLessThanOrEqual(tickerRect.y + 4);
      }
    }

    // Desktop click + roving keyboard + hidden aria-live value + light-only frame variable
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const abacus = page.getByRole('group', { name: 'Abacus' });

    const firstOneBead = abacus.getByRole('button', { name: 'One bead 1, rod 13' });
    const beforeStyle = await firstOneBead.getAttribute('style');
    await firstOneBead.click();
    const afterStyle = await firstOneBead.getAttribute('style');
    expect(afterStyle).not.toEqual(beforeStyle);
    await expect(firstOneBead).toHaveAttribute('aria-pressed', 'true');

    const srVal = page.getByTestId('hero-abacus-sr-value');
    await expect(srVal).toHaveText('1');
    const srBox = await srVal.boundingBox();
    expect(srBox?.width ?? 0).toBeLessThanOrEqual(2);

    // Roving tabindex: single Tab stop
    await expect(abacus.locator('[tabindex="0"]')).toHaveCount(1);
    await firstOneBead.focus();
    await page.keyboard.press('ArrowLeft');
    const rod12OneBead = abacus.getByRole('button', { name: 'One bead 1, rod 12' });
    await expect(rod12OneBead).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(rod12OneBead).toHaveAttribute('aria-pressed', 'true');

    // Confirm light-only mode (no theme toggle button and light frame variable)
    await expect(page.getByRole('button', { name: /Switch to dark mode/i })).toHaveCount(0);
    const frameVar = await abacus.evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--ha-frame').trim()
    );
    expect(frameVar).toBe('#6a5240');

    // Reduced motion removes bead & board transitions
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const reducedDur = await page
      .getByRole('group', { name: 'Abacus' })
      .locator('.bead')
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).transitionDuration));
    expect(reducedDur).toBeLessThanOrEqual(0.001);
  });

  test('9. Kids course cards render 4:3 photos with alt text, naturalWidth > 0 & equal row heights', async ({
    page,
  }) => {
    const seededSlugs = [
      'abacus-kids',
      'vedic-maths-kids',
      'finger-math-kids',
      'us-curriculum-math',
      'jolly-phonics-kids',
      'jolly-grammar-kids',
      'handwriting-kids',
      'tamil-phonics-kids',
      'hindi-phonics-kids',
      'pracharexam-hindi-kids',
      'rubiks-cube-kids',
      'kids-summer-camp',
    ];

    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });

      for (const route of ['/', '/courses/kids']) {
        await page.goto(route);
        await expect(
          page.locator(`article[data-course-slug="abacus-kids"]`).first()
        ).toBeVisible();

        for (const slug of seededSlugs) {
          const card = page.locator(`article[data-course-slug="${slug}"]`).first();
          await expect(card).toBeVisible();
          await card.scrollIntoViewIfNeeded();

          const img = card.locator('img');
          await expect(img).toHaveCount(1);
          const alt = await img.getAttribute('alt');
          expect(alt?.trim().length ?? 0).toBeGreaterThan(5);

          await expect
            .poll(async () => img.evaluate((el: HTMLImageElement) => el.naturalWidth), {
              timeout: 10000,
            })
            .toBeGreaterThan(0);

          const ratio = await img.evaluate((el: HTMLImageElement) => {
            const rect = el.getBoundingClientRect();
            return rect.width / rect.height;
          });
          expect(ratio).toBeGreaterThan(1.3);
          expect(ratio).toBeLessThan(1.37);
        }

        // No horizontal overflow (matches test 8's 2px tolerance at 1024px)
        const docDelta = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(docDelta).toBeLessThanOrEqual(width === 1024 ? 2 : 1);

        // Equal card heights per row when width >= 768px
        if (width >= 768) {
          const rowMismatches = await page.evaluate(() => {
            const cards = Array.from(document.querySelectorAll('article[data-course-slug]'));
            const rows = new Map<number, number[]>();
            for (const c of cards) {
              const rect = c.getBoundingClientRect();
              const topKey = Math.round(rect.top / 10) * 10;
              const arr = rows.get(topKey) ?? [];
              arr.push(rect.height);
              rows.set(topKey, arr);
            }
            let mismatches = 0;
            for (const heights of rows.values()) {
              if (Math.max(...heights) - Math.min(...heights) > 2) mismatches += 1;
            }
            return mismatches;
          });
          expect(rowMismatches).toBe(0);
        }
      }
    }

    // Light-only check on /courses/kids (no dark toggle, no dark class)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/courses/kids');
    await expect(page.getByRole('button', { name: /Switch to dark mode/i })).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    const abacusCard = page.locator('article[data-course-slug="abacus-kids"]').first();
    await abacusCard.scrollIntoViewIfNeeded();
    await expect(abacusCard.locator('img')).toBeVisible();
  });

  test('10. Kids course card renders quiet neutral placeholder when image is missing', async ({
    page,
  }) => {
    await page.route('**/images/courses/**', (route) => route.abort('failed'));
    await page.goto('/courses/kids');

    const abacusCard = page.locator('article[data-course-slug="abacus-kids"]').first();
    await expect(abacusCard).toBeVisible();
    await abacusCard.scrollIntoViewIfNeeded();

    const placeholder = abacusCard.getByTestId('course-image-placeholder');
    await expect(placeholder).toBeVisible({ timeout: 10000 });
    await expect(placeholder).toHaveAttribute('role', 'img');
    const ariaLabel = await placeholder.getAttribute('aria-label');
    expect(ariaLabel?.trim().length ?? 0).toBeGreaterThan(5);
    await expect(placeholder.locator('svg')).toHaveCount(1);
    await expect(abacusCard.locator('img')).toHaveCount(0);
  });
});
