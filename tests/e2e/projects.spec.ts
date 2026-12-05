import { expect, test } from '@playwright/test';

test.describe('Phase 6 Projects Experience', () => {
  test('filters, searches, opens dossier, inspects gallery modal, and navigates prev/next', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects');

    // Search for SoundAsk
    const searchInput = page.getByLabel('Search projects');
    await searchInput.fill('SoundAsk');
    await expect(page.getByText('1 / 24 MISSIONS')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'SoundAsk' })).toBeVisible();

    // Reset filters
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByText('24 / 24 MISSIONS')).toBeVisible();

    // Filter by SECONDARY tier and verify Archive table shows entries
    await page.getByRole('button', { name: 'SECONDARY', exact: true }).click();
    await expect(page.getByText('8 / 24 MISSIONS')).toBeVisible();
    await expect(page.getByText('$ ls -la /archive')).toBeVisible();

    // Reset and open SoundAsk dossier
    await page.getByRole('button', { name: 'Reset' }).click();
    await page.getByRole('link', { name: 'SoundAsk' }).first().click();
    await page.waitForURL('**/projects/soundask');

    await expect(page.getByRole('heading', { level: 1, name: /SoundAsk/i })).toBeVisible();
    await expect(page.getByText(/DECLASSIFIED \/\/ DOSSIER_UNLOCKED/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Briefing/i })).toBeVisible();

    // Navigate Next Mission -> verify adjacent dossier loads, then Prev returns to SoundAsk
    const nextLink = page.getByRole('link', { name: /NEXT MISSION/i });
    const nextHref = await nextLink.getAttribute('href');
    expect(nextHref).toMatch(/^\/projects\/.+/);
    await nextLink.click();
    await page.waitForURL(`**${nextHref}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Navigate Prev Mission -> back to SoundAsk
    await page.getByRole('link', { name: /PREVIOUS MISSION/i }).click();
    await page.waitForURL('**/projects/soundask');

    // Open Couple App dossier and test gallery lightbox modal + Escape close
    await page.goto('/projects/couple-app');
    const inspectBtn = page.getByRole('button', { name: /INSPECT/i }).first();
    await expect(inspectBtn).toBeVisible();
    await inspectBtn.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Check 390px mobile zero overflow on /projects and /projects/soundask
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/projects');
    const overflowIndex = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflowIndex).toBe(false);

    await page.goto('/projects/soundask');
    const overflowDossier = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflowDossier).toBe(false);

    expect(errors).toEqual([]);
  });
});
