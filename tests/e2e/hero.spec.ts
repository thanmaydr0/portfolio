import { expect, test } from '@playwright/test';

test.describe('Phase 4 Megacity Hero & Fallbacks', () => {
  test('renders real DOM hero content and switches cleanly across ULTRA, LOW, and OFF tiers', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
      window.localStorage.setItem('portfolio-fx-tier', 'ULTRA');
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: /Thanmay D R/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /View Missions/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Open Terminal/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Download Resume/i })).toBeVisible();

    // Give lazy-loaded 3D canvas a moment to mount or fallback cleanly
    await page.waitForTimeout(700);

    // Cycle FX tier cleanly to LOW and OFF regardless of adaptive downgrade timing
    const fxBtn = page.getByRole('button', { name: /Cycle FX tier/i });
    for (let i = 0; i < 4; i++) {
      if ((await fxBtn.textContent())?.includes('FX:LOW')) break;
      await fxBtn.click();
    }
    await expect(fxBtn).toContainText('FX:LOW');
    // LOW tier renders 2D parallax silhouette + lightweight rain <canvas>
    await expect(page.locator('#hero canvas')).toHaveCount(1);
    await fxBtn.click(); // LOW -> OFF
    await expect(fxBtn).toContainText('FX:OFF');
    await expect(page.locator('#hero canvas')).toHaveCount(0);

    // Navigate away and back to ensure 3D disposal doesn't throw
    await page.getByRole('link', { name: /View Missions/i }).click();
    await page.waitForURL('**/projects');
    await page.getByRole('link', { name: /Return Home/i }).click();
    await page.waitForURL(/\/$/);

    expect(errors).toEqual([]);
  });
});
