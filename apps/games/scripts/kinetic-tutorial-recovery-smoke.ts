import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { latest, watchGroup } from './kinetic-group-observer.ts';
import {
  startTutorial,
  tutorialStep,
  tutorialNext,
  tutorialHeadingFocused,
  tutorialSaved,
  tutorialShot,
} from './kinetic-tutorial-support.ts';

export async function tutorialRecoverySmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const watch = watchGroup(page);
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await startTutorial(page, watch);
    const before = structuredClone(latest(watch).design);
    await page.locator('#tutorial-skip').click();
    await tutorialStep(page, 'platform');
    await tutorialHeadingFocused(page);
    await page.locator('#tutorial-show').click();
    assert.equal(await page.locator('[data-kind="beam"]').evaluate((node) => node === document.activeElement), true);
    assert.deepEqual(latest(watch).design, before, 'Recovery only focuses the missing prerequisite');
    await page.locator('[data-kind="beam"]').click();
    await page.locator('#tutorial-show').click();
    assert.equal(await page.locator('#place-center').evaluate((node) => node === document.activeElement), true);
    await page.locator('#place-center').click();
    await tutorialNext(page, 'platform', 'ball');
    for (const next of ['move', 'rotate', 'run', 'pause', 'reset', 'connect', 'debug']) {
      await page.locator('#tutorial-skip').click();
      await tutorialStep(page, next);
      await tutorialHeadingFocused(page);
    }
    assert.equal(await page.locator('#mode').textContent(), 'EDIT');
    const edits = watch.edits.length;
    await page.locator('#tutorial-show').click();
    assert.equal(await page.locator('#part-picker').inputValue(), 'tutorial-switch');
    assert.equal(await page.locator('#connect-selected').evaluate((node) => node === document.activeElement), true);
    assert.equal(watch.edits.length, edits, 'Debug recovery does not manufacture the missing wire');
    await page.locator('#connect-selected').click();
    await page.locator('#tutorial-show').click();
    assert.equal(await page.locator('#part-picker').inputValue(), 'tutorial-motor');
    await page.locator('#connect-selected').click();
    await until(() => latest(watch).design.links.length === 1, 'Recovered connection is durably saved');
    await tutorialSaved(page);
    assert.equal(await page.locator('#tutorial-next').isDisabled(), true);
    await page.locator('#tutorial-show').click();
    assert.equal(await page.locator('#part-setting').evaluate((node) => node === document.activeElement), true);
    await page.locator('#part-setting').selectOption('1');
    await page.getByRole('button', { name: 'Apply setting', exact: true }).click();
    await tutorialSaved(page);
    await page.locator('#play').click();
    await tutorialNext(page, 'debug', 'invite');
    await page.locator('#pause').click();
    await tutorialShot(page, 'skipped-prerequisite-recovery');
  } catch (error) {
    await tutorialShot(page, 'recovery-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
