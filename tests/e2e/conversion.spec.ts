import { expect, test } from '@playwright/test';

test.describe('Phase 9 Conversion & Discoverability', () => {
  test('validates contact form, enforces honeypot and time-trap spam checks, and verifies resume/credits/SEO', async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Time-trap check: submit valid form within < 1500ms of landing
    await page.goto('/');
    await page.locator('#contact-name').fill('Fast Bot');
    await page.locator('#contact-email').fill('bot@example.com');
    await page.locator('#contact-message').fill('Automated fast submission spam attempt test.');
    await page.getByRole('button', { name: /Transmit Uplink/i }).click();
    await expect(page.getByText(/ANTI_BOT_DELAY/i)).toBeVisible();

    // Wait past time-trap window (> 1500ms) for human-speed validation checks
    await page.waitForTimeout(1600);

    // 2. Live Zod validation check
    await page.locator('#contact-name').fill('A');
    await page.locator('#contact-email').fill('not-an-email');
    await page.locator('#contact-message').fill('short');
    await page.getByRole('button', { name: /Transmit Uplink/i }).click();
    await expect(page.getByText(/Identifier must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/Enter a valid return email address/i)).toBeVisible();
    await expect(page.getByText(/Transmission payload must be at least 10 characters/i)).toBeVisible();

    // 3. Honeypot check
    await page.locator('#contact-name').fill('Spam Bot');
    await page.locator('#contact-email').fill('spam@example.com');
    await page.locator('#contact-message').fill('Valid message length blocked by hidden honeypot.');
    await page.locator('#contact-company-website').fill('https://spam.invalid', { force: true });
    await page.getByRole('button', { name: /Transmit Uplink/i }).click();
    await expect(page.getByText(/honeypot verification/i)).toBeVisible();

    // 4. Clean submission + Copy Email
    await page.locator('#contact-company-website').fill('', { force: true });
    await page.getByRole('button', { name: /Transmit Uplink/i }).click();
    await expect(page.getByText(/UPLINK_TRANSMITTED \/\/ 200_OK/i)).toBeVisible();
    await page.getByRole('button', { name: /Copy Email/i }).click();
    await expect(page.getByRole('button', { name: /Copied/i })).toBeVisible();

    // 5. Verify Person JSON-LD + OG/manifest/sitemap/robots/icon + disabled analytics by default on /
    const hasPersonLd = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      return nodes.some((n) => (n.textContent ?? '').includes('"@type":"Person"'));
    });
    expect(hasPersonLd).toBe(true);
    expect(await page.locator('script[data-analytics]').count()).toBe(0);

    for (const seoPath of [
      '/sitemap.xml',
      '/robots.txt',
      '/manifest.webmanifest',
      '/opengraph-image',
      '/icon',
      '/projects/soundask/opengraph-image',
    ]) {
      const res = await request.get(seoPath);
      expect(res.status(), `Expected 200 OK for ${seoPath}`).toBe(200);
    }

    // 6. Verify Resume viewer, PDF download, and ATS Print Sheet
    await page.goto('/resume');
    await expect(page.locator('iframe[src*="/Thanmay_DR_Resume.pdf"]')).toBeVisible();
    const pdfRes = await request.get('/Thanmay_DR_Resume.pdf');
    expect(pdfRes.status()).toBe(200);

    await page.getByRole('button', { name: /ATS Print Sheet/i }).click();
    await expect(
      page.getByRole('article', { name: /ATS-friendly printable resume/i }),
    ).toContainText('C M R Institute of Technology');

    // 7. Verify /credits page generated from docs/CREDITS.md
    await page.goto('/credits');
    await expect(page.getByText('d3-force')).toBeVisible();
    await expect(page.getByText('ISC License')).toBeVisible();

    // 8. Mobile 390px overflow check on /resume and /#contact
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/resume');
    const resumeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(resumeOverflow).toBe(false);

    await page.goto('/#contact');
    const contactOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(contactOverflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
