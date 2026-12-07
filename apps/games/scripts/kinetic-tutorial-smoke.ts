import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { latest } from './kinetic-group-observer.ts';
import { startTutorial, tutorialShot, watchTutorial } from './kinetic-tutorial-support.ts';
import { tutorialStartupFailure, tutorialPauseResume } from './kinetic-tutorial-lifecycle.ts';
import { tutorialStartupCancellation } from './kinetic-tutorial-cancellation.ts';
import { tutorialProgression } from './kinetic-tutorial-progression.ts';
import { tutorialAccessibility } from './kinetic-tutorial-accessibility.ts';
import { tutorialRecoverySmoke } from './kinetic-tutorial-recovery-smoke.ts';
import { tutorialStorageSmoke } from './kinetic-tutorial-storage-smoke.ts';
import { tutorialLibrarySmoke } from './kinetic-tutorial-library.ts';
import { tutorialResetSmoke } from './kinetic-tutorial-reset-smoke.ts';

export async function tutorialSmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const watch = watchTutorial(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await until(() => watch.states.length > 0, 'Original workshop ready');
    await tutorialStartupFailure(page, watch);
    await tutorialStartupCancellation(page, watch);
    const { original, before } = await startTutorial(page, watch);
    await tutorialPauseResume(page, watch, original);
    await tutorialLibrarySmoke(page);
    await tutorialProgression(page, watch);
    await page.locator('#tutorial-return').click();
    await page.waitForURL(original);
    await connected(page);
    assert.equal(await page.getByLabel('Part collection', { exact: true }).inputValue(), 'all');
    await until(() => JSON.stringify(latest(watch).design) === JSON.stringify(before), 'Original project restored');
    assert.deepEqual(latest(watch).design, before, 'All learning occurs in a separate workshop');
    await tutorialResetSmoke(page, origin);
    assert.deepEqual(errors, []);
    await tutorialRecoverySmoke(browser, origin);
    await tutorialStorageSmoke(browser, origin);
    await tutorialAccessibility(browser, origin);
    console.log(
      'W11 tutorial passed: 11 real tasks, durable progress, recovery, preserved project and accessible controls.',
    );
  } catch (error) {
    await tutorialShot(page, 'failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
