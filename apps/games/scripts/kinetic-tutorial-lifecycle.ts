import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { latest, type GroupWatch } from './kinetic-group-observer.ts';
import { openTutorialHelp, tutorialShot, tutorialStep } from './kinetic-tutorial-support.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';

export async function tutorialStartupFailure(page: Page, watch: GroupWatch) {
  const original = page.url();
  const before = structuredClone(latest(watch).design);
  await openTutorialHelp(page);
  await page.locator('.tutorial-preview button').click();
  assert.equal(await page.locator('.tutorial-preview').getAttribute('data-playing'), 'true');
  await page.keyboard.press('Escape');
  await page.locator('#tutorial-start').waitFor({ state: 'hidden' });
  await page.locator('.tutorial-preview').waitFor({ state: 'detached' });
  assert.equal(await page.locator('#tutorial-help').evaluate((node) => node === document.activeElement), true);
  assert.deepEqual(latest(watch).design, before, 'Escape does not change the current blueprint');
  await openTutorialHelp(page);
  assert.equal(await page.locator('.tutorial-preview').getAttribute('data-playing'), 'false');
  const release = Promise.withResolvers<void>();
  const received = Promise.withResolvers<void>();
  const endpoint = '**/games/ws/machine-private/fork';
  let requests = 0;
  await page.route(endpoint, async (route) => {
    requests += 1;
    received.resolve();
    await release.promise;
    await route.fulfill({ status: 503, body: 'Temporarily unavailable' });
  });
  try {
    await page.locator('#tutorial-start').click();
    await received.promise;
    assert.equal(await page.locator('#tutorial-start').isDisabled(), true, 'Startup is single-flight');
    assert.equal(page.url(), original, 'Navigation waits for a successfully created tutorial workshop');
    release.resolve();
    await page.waitForFunction(() => !(document.getElementById('tutorial-start') as HTMLButtonElement)?.disabled);
    assert.equal(requests, 1);
    assert.equal(page.url(), original);
    assert.deepEqual(latest(watch).design, before, 'Failed startup preserves the original design');
    await tutorialShot(page, 'startup-error');
  } finally {
    release.resolve();
    await page.unroute(endpoint);
    await page.keyboard.press('Escape');
  }
}

export async function tutorialPauseResume(page: Page, watch: GroupWatch, sourceWorkshop: string) {
  await tutorialStep(page, 'inventory');
  const before = structuredClone(latest(watch).design);
  const original = page.url();
  const edits = watch.edits.length;
  await page.locator('#tutorial-stop').click();
  await page.locator('#tutorial-guide').waitFor({ state: 'hidden' });
  assert.equal(page.url(), original);
  await openTutorialHelp(page);
  await page.locator('#tutorial-resume').click();
  await tutorialStep(page, 'inventory');
  assert.deepEqual(latest(watch).design, before, 'Pausing and resuming the guide preserve the scene');
  assert.equal(watch.edits.length, edits, 'Tutorial controls do not issue design commands');
  await page.locator('#tutorial-stop').click();
  await page.locator('#tutorial-guide').waitFor({ state: 'hidden' });
  await page.goto(sourceWorkshop);
  await connected(page);
  await openTutorialHelp(page);
  await page.locator('#tutorial-resume').click();
  const room = new URL(original).searchParams.get('room');
  await page.waitForURL((url) => url.searchParams.get('room') === room);
  await connected(page);
  await tutorialStep(page, 'inventory');
  await until(
    () => JSON.stringify(latest(watch).design) === JSON.stringify(before),
    'Stopped tutorial resumes its existing workshop',
  );
  assert.deepEqual(latest(watch).design, before, 'Cross-workshop resume preserves the tutorial design');
  assert.equal(await page.locator('#tutorial-next').isDisabled(), true, 'Resume does not complete the task');
  assert.equal(watch.edits.length, edits, 'Cross-workshop resume issues no design command');
  await tutorialShot(page, 'cross-workshop-resume');
}
