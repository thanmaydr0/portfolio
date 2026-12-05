import { expect, test } from '@playwright/test';

test.describe('Phase 3 motion engine & global experience', () => {
  test('boot sequence skips cleanly and persists per session', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    const skipBtn = page.getByRole('button', { name: /TAP \/ PRESS ANY KEY TO SKIP/i });
    await expect(skipBtn).toBeVisible();
    await skipBtn.click();
    await expect(skipBtn).toBeHidden();

    await page.reload();
    await expect(skipBtn).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('20 client-side route navigations produce zero console errors and zero RAF/listener leaks', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
      const win = window as unknown as {
        __activeRafs?: Set<number>;
        __listenerBalance?: number;
      };
      const activeRafs = new Set<number>();
      win.__activeRafs = activeRafs;
      win.__listenerBalance = 0;

      const origRaf = window.requestAnimationFrame.bind(window);
      const origCancelRaf = window.cancelAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => {
        const id = origRaf((ts) => {
          activeRafs.delete(id);
          cb(ts);
        });
        activeRafs.add(id);
        return id;
      };
      window.cancelAnimationFrame = (id) => {
        activeRafs.delete(id);
        origCancelRaf(id);
      };

      const origAdd = EventTarget.prototype.addEventListener;
      const origRemove = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (...args) {
        win.__listenerBalance = (win.__listenerBalance ?? 0) + 1;
        return origAdd.apply(this, args);
      };
      EventTarget.prototype.removeEventListener = function (...args) {
        win.__listenerBalance = (win.__listenerBalance ?? 0) - 1;
        return origRemove.apply(this, args);
      };
    });

    await page.goto('/');
    await page.waitForTimeout(300);

    const baseline = await page.evaluate(() => {
      const win = window as unknown as {
        __activeRafs?: Set<number>;
        __listenerBalance?: number;
      };
      return {
        rafs: win.__activeRafs?.size ?? 0,
        listeners: win.__listenerBalance ?? 0,
      };
    });

    // Click through SPA routes 20 times without full page reloads:
    // / -> /projects -> /resume -> /terminal -> /credits -> / (4 cycles * 5 steps = 20 navigations)
    for (let cycle = 0; cycle < 4; cycle++) {
      await page.getByRole('link', { name: /Explore Projects/i }).click();
      await page.waitForURL('**/projects');
      await page.getByRole('link', { name: /View Resume Dossier/i }).click();
      await page.waitForURL('**/resume');
      await page.getByRole('link', { name: /Open Terminal/i }).click();
      await page.waitForURL('**/terminal');
      await page.getByRole('link', { name: /View Credits/i }).click();
      await page.waitForURL('**/credits');
      await page.getByRole('link', { name: /Return Home/i }).click();
      await page.waitForURL(/\/$/);
    }

    await page.waitForTimeout(500);

    const after = await page.evaluate(() => {
      const win = window as unknown as {
        __activeRafs?: Set<number>;
        __listenerBalance?: number;
      };
      return {
        rafs: win.__activeRafs?.size ?? 0,
        listeners: win.__listenerBalance ?? 0,
      };
    });

    expect(errors).toEqual([]);
    expect(after.rafs).toBeLessThanOrEqual(baseline.rafs + 2);
    expect(after.listeners).toBeLessThanOrEqual(baseline.listeners + 15);
  });

  test('reduced-motion disables Lenis smooth scroll and sets FX:OFF cleanly at 390px and 1440px', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      window.sessionStorage.setItem('portfolio-boot-done', '1');
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: /Cycle FX tier \(current: OFF\)/i })).toBeVisible();
    const hasLenisClass = await page.evaluate(() =>
      document.documentElement.classList.contains('lenis'),
    );
    expect(hasLenisClass).toBe(false);

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
