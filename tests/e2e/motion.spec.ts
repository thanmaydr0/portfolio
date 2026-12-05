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

      const trackedListeners = new WeakMap<EventTarget, Map<string, Set<unknown>>>();
      const trackTarget = (t: EventTarget) => t === window || t === document;
      let uniqueGlobalCount = 0;

      const keyFor = (type: string, opts: unknown) => {
        const cap =
          typeof opts === 'boolean'
            ? opts
            : Boolean(opts && typeof opts === 'object' && 'capture' in opts && opts.capture);
        return `${type}:${cap ? '1' : '0'}`;
      };

      const origAdd = EventTarget.prototype.addEventListener;
      const origRemove = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (type, listener, options) {
        if (listener && trackTarget(this)) {
          let byKey = trackedListeners.get(this);
          if (!byKey) {
            byKey = new Map();
            trackedListeners.set(this, byKey);
          }
          const k = keyFor(type, options);
          let set = byKey.get(k);
          if (!set) {
            set = new Set();
            byKey.set(k, set);
          }
          if (!set.has(listener)) {
            set.add(listener);
            uniqueGlobalCount += 1;
            win.__listenerBalance = uniqueGlobalCount;
          }
        }
        return origAdd.call(this, type, listener, options);
      };
      EventTarget.prototype.removeEventListener = function (type, listener, options) {
        if (listener && trackTarget(this)) {
          const byKey = trackedListeners.get(this);
          const k = keyFor(type, options);
          const set = byKey?.get(k);
          if (set?.has(listener)) {
            set.delete(listener);
            uniqueGlobalCount = Math.max(0, uniqueGlobalCount - 1);
            win.__listenerBalance = uniqueGlobalCount;
          }
        }
        return origRemove.call(this, type, listener, options);
      };
    });

    await page.goto('/');
    // Wait for lazy Hero fallback/3D chunk and initial 550ms ScrambleText intro to settle.
    await page.waitForTimeout(900);

    const readStats = () =>
      page.evaluate(() => {
        const win = window as unknown as {
          __activeRafs?: Set<number>;
          __listenerBalance?: number;
        };
        return {
          rafs: win.__activeRafs?.size ?? 0,
          listeners: win.__listenerBalance ?? 0,
        };
      });

    const baseline = await readStats();
    let afterFirstCycle = baseline;

    // Click through SPA routes 20+ times without full page reloads:
    // / -> /projects -> /projects/soundask -> /projects -> / -> /resume -> /terminal -> /credits -> / (4 cycles * 8 steps = 32 navigations)
    for (let cycle = 0; cycle < 4; cycle++) {
      await page.getByRole('link', { name: /View Missions/i }).click();
      await page.waitForURL('**/projects');
      await page.getByRole('link', { name: 'SoundAsk' }).first().click();
      await page.waitForURL('**/projects/soundask');
      await page.getByRole('link', { name: /Back to Mission Database/i }).click();
      await page.waitForURL('**/projects');
      await page.getByRole('link', { name: 'AKIRA//DR' }).first().click();
      await page.waitForURL(/\/$/);
      await page.getByRole('link', { name: /Download Resume/i }).click();
      await page.waitForURL('**/resume');
      await page.getByRole('link', { name: /Open Terminal/i }).click();
      await page.waitForURL('**/terminal');
      await page.getByRole('link', { name: /View Credits/i }).click();
      await page.waitForURL('**/credits');
      await page.getByRole('link', { name: /Return Home/i }).click();
      await page.waitForURL(/\/$/);

      if (cycle === 0) {
        await page.waitForTimeout(900);
        afterFirstCycle = await readStats();
      }
    }

    await page.waitForTimeout(900);
    const after = await readStats();

    expect(errors).toEqual([]);
    expect(after.rafs).toBeLessThanOrEqual(afterFirstCycle.rafs + 1);
    expect(after.rafs).toBeLessThanOrEqual(baseline.rafs + 3);
    expect(after.listeners).toBeLessThanOrEqual(afterFirstCycle.listeners + 2);
    expect(after.listeners).toBeLessThanOrEqual(baseline.listeners + 8);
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
