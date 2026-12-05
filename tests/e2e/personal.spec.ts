import { expect, test } from '@playwright/test';

test.describe('Phase 7 Personal Sections', () => {
  test('renders About, Stats, Neural Map (Canvas/2D/Table), System Log, and Trophy Room cleanly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
      window.localStorage.setItem('portfolio-fx-tier', 'HIGH');
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Stats Strip
    await expect(page.getByText('SYS//VERIFIED_TELEMETRY_STRIP')).toBeVisible();
    await expect(page.getByText('Public Repos')).toBeVisible();

    // 2. About Section ("IDENTITY.DAT") & hidden lore reveal
    await expect(page.getByText('OPERATOR_ID // AKIRA//DR')).toBeVisible();
    const loreBtn = page.getByRole('button', { name: /HIDDEN_LORE \/\/ INSPECT_SIDE_CHANNELS/i });
    await loreBtn.click();
    await expect(page.getByText(/data entry \[BLOCKED\]/i)).toBeVisible();

    // 3. Skills Neural Map: canvas -> LOW 2D SVG fallback -> Table toggle -> Filter Mission Database
    const canvasMap = page.getByRole('img', {
      name: /Interactive force-directed Neural Skill Map/i,
    });
    await expect(canvasMap).toBeVisible();

    // Cycle FX down to LOW to verify 2D SVG fallback renders
    const fxBtn = page.getByRole('button', { name: /Cycle FX tier/i });
    await fxBtn.click(); // HIGH -> LOW
    await expect(fxBtn).toContainText('FX:LOW');
    await expect(page.getByRole('img', { name: /2D Neural Skill Map topology/i })).toBeVisible();

    // Switch to Accessible Table View and filter Mission Database by FastAPI
    await page.getByRole('button', { name: 'Table', exact: true }).click();
    const row = page.locator('#skills tr', { hasText: 'FastAPI' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Filter', exact: true }).click();

    await expect(page.getByText(/NEURAL_MAP \/\/ FILTER_ACTIVE:/i)).toBeVisible();
    await expect(page.getByText('FastAPI', { exact: false }).first()).toBeVisible();

    // Reset neural filter cleanly
    await page.getByRole('button', { name: /Clear Neural Filter/i }).click();

    // 4. Timeline ("SYSTEM LOG") sector toggle
    await expect(page.getByText('Fifth Semester (Current)')).toBeVisible();
    const sem3Btn = page.getByRole('button', { name: /SEM_03.*Third Semester/i });
    await sem3Btn.click();
    await expect(page.getByText(/C:\/3rdsem directory was not present on disk/i)).toBeVisible();

    // 5. Trophy Room ("TROPHY ROOM") real cards + honest TODO card + Modal inspect
    await expect(page.getByText('Art Club — Active Member')).toBeVisible();
    await expect(page.getByText('Certificates Pending Upload')).toBeVisible();
    await page.getByRole('button', { name: /Art Club — Active Member/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // 6. Verify 390px responsive viewport zero horizontal overflow
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
});
