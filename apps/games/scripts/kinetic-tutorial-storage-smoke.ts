import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { TUTORIAL_STORAGE_KEY } from '../src/kinetic/tutorial-storage.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { latest, watchGroup } from './kinetic-group-observer.ts';
import {
  openTutorialHelp,
  startTutorial,
  tutorialStep,
  tutorialNext,
  tutorialShot,
} from './kinetic-tutorial-support.ts';

export async function tutorialStorageSmoke(browser: Browser, origin: string) {
  for (const mode of ['local', 'both']) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    // Narrow quota fault: only tutorial progress writes fail. All editor, room,
    // identity, preferences and IndexedDB operations use their normal paths.
    await context.addInitScript(
      ({ key, both }) => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === key && (both || this === localStorage))
            throw new DOMException('Tutorial quota fixture', 'QuotaExceededError');
          return write.call(this, name, value);
        };
      },
      { key: TUTORIAL_STORAGE_KEY, both: mode === 'both' },
    );
    const page = await context.newPage();
    const watch = watchGroup(page);
    try {
      await page.goto(origin + '/games/kinetic/?new=1');
      await connected(page);
      const original = page.url();
      const before = structuredClone(latest(watch).design);
      if (mode === 'both') {
        await openTutorialHelp(page);
        await page.locator('#tutorial-start').click();
        await page.locator('.tutorial-dialog output').filter({ hasText: 'could not save a return route' }).waitFor();
        assert.equal(page.url(), original, 'No navigation if neither storage can preserve the return route');
        assert.deepEqual(latest(watch).design, before);
        assert.equal(await page.locator('#tutorial-start').isEnabled(), true);
        await tutorialShot(page, 'storage-refusal');
      } else {
        await startTutorial(page, watch);
        await page.locator('#tutorial-guide .tutorial-status').filter({ hasText: 'session only' }).waitFor();
        await page.locator('#tutorial-show').click();
        await page.locator('[data-kind="beam"]').click();
        await tutorialNext(page, 'inventory', 'platform');
        await page.reload();
        await connected(page);
        await tutorialStep(page, 'platform');
        const progress = await page.evaluate(
          (key) => ({ local: localStorage.getItem(key), tab: JSON.parse(sessionStorage.getItem(key) ?? 'null') }),
          TUTORIAL_STORAGE_KEY,
        );
        assert.equal(progress.local, null);
        assert.equal(progress.tab?.index, 1, 'Session storage resumes the correct task after reload');
        await tutorialShot(page, 'session-only-reload');
        await page.locator('#tutorial-return').click();
        await page.waitForURL(original);
        await connected(page);
        await until(
          () => JSON.stringify(latest(watch).design) === JSON.stringify(before),
          'Session-only return preserves the original blueprint',
        );
      }
    } catch (error) {
      await tutorialShot(page, 'storage-' + mode + '-failure').catch(() => undefined);
      throw error;
    } finally {
      await context.close();
    }
  }
}
