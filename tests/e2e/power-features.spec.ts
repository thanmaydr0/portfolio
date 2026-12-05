import { expect, test } from '@playwright/test';

test.describe('Phase 8 Power Features', () => {
  test('terminal overlay, /terminal commands, palette Ctrl+K, theme persistence, sound guard, and easter eggs work end to end', async ({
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
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Verify Sound defaults OFF cleanly (no autoplay)
    const soundBtn = page.getByRole('button', { name: /Toggle sound effects/i });
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');

    // 2. Toggle Terminal overlay with backtick (`) key & run real commands + Tab completion + history
    await page.keyboard.press('`');
    const termDialog = page.getByRole('dialog', { name: /Interactive cyberpunk terminal/i });
    await expect(termDialog).toBeVisible();

    const overlayInput = termDialog.getByLabel('Terminal command input');
    await overlayInput.fill('neofetch');
    await overlayInput.press('Enter');
    await expect(termDialog.getByText(/38 public/i)).toBeVisible();

    await overlayInput.fill('open sounda');
    await overlayInput.press('Tab');
    await expect(overlayInput).toHaveValue('open soundask ');

    await overlayInput.fill('sudo hire me');
    await overlayInput.press('Enter');
    await expect(termDialog.getByText(/ACCESS GRANTED:/i)).toBeVisible();
    await expect(termDialog.getByRole('link', { name: /Proceed to \/#contact/i })).toBeVisible();

    // Up arrow restores last command from history
    await overlayInput.press('ArrowUp');
    await expect(overlayInput).toHaveValue('sudo hire me');

    // Close overlay via Escape
    await page.keyboard.press('Escape');
    await expect(termDialog).toBeHidden();

    // 3. Easter Egg counter incremented (1/7 from sudo hire me) + Konami Code (2/7) + Modal portal check
    const eggsBtn = page.getByRole('button', { name: /Easter eggs discovered: 1 of 7/i });
    await expect(eggsBtn).toBeVisible();

    const konami = [
      'ArrowUp',
      'ArrowUp',
      'ArrowDown',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ArrowLeft',
      'ArrowRight',
      'b',
      'a',
    ];
    for (const k of konami) {
      await page.keyboard.press(k);
    }
    await expect(page.getByText('KONAMI_PROTOCOL // OVERRIDE_UNLOCKED')).toBeVisible();
    await page.getByRole('button', { name: 'Dismiss' }).click();
    const eggsBtnAfter = page.getByRole('button', { name: /Easter eggs discovered: 2 of 7/i });
    await expect(eggsBtnAfter).toBeVisible();
    await eggsBtnAfter.click();
    const eggsDialog = page.getByRole('dialog', { name: 'SECRETS // EASTER_EGGS' });
    await expect(eggsDialog).toBeVisible();
    await expect(eggsDialog.getByRole('listitem')).toHaveCount(7);
    const closeBox = await eggsDialog.getByRole('button', { name: 'Close dialog' }).boundingBox();
    expect(closeBox?.y ?? -1).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(eggsDialog).toBeHidden();

    // 4. Switch theme via Header Theme Picker & verify localStorage persistence after reload
    await page.getByRole('button', { name: /Switch theme/i }).click();
    await page.getByRole('option', { name: /NEON-DUSK/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'NEON-DUSK');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'NEON-DUSK');

    // 5. Command Palette (Ctrl+K): proper combobox/listbox ARIA + keyboard arrow/Enter navigation
    await page.keyboard.press('Control+k');
    const paletteDialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(paletteDialog).toBeVisible();
    const combo = paletteDialog.getByRole('combobox');
    await expect(combo).toBeFocused();
    await combo.fill('SoundAsk');
    await expect(paletteDialog.getByRole('option', { name: /SoundAsk/i }).first()).toBeVisible();
    await combo.press('Enter');
    await page.waitForURL('**/projects/soundask');

    // 6. Verify sound toggle on explicit user gesture, then mute back
    const soundBtnReloaded = page.getByRole('button', { name: /Toggle sound effects/i });
    await soundBtnReloaded.click();
    await expect(soundBtnReloaded).toHaveAttribute('aria-pressed', 'true');
    await soundBtnReloaded.click();
    await expect(soundBtnReloaded).toHaveAttribute('aria-pressed', 'false');

    // Confirm zero runtime or network console errors across normal routes before intentional 404 check
    expect(errors).toEqual([]);
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 7. Visit 404 SIGNAL LOST page + run probe
    await page.goto('/nonexistent-sector-check');
    await expect(page.getByText('SIGNAL LOST').first()).toBeVisible();
    await page.getByRole('button', { name: /Run Signal Probe/i }).click();
    await expect(page.getByText(/ERR_404/i).first()).toBeVisible();

    // 8. Standalone /terminal route on mobile 390px: quick-command chips + 0 horizontal overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/terminal');
    await page.getByRole('button', { name: 'whoami', exact: true }).first().click();
    await expect(page.getByText(/Thanmay D R \/\/ AKIRA\/\/DR/i)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    expect(pageErrors).toEqual([]);
  });
});
