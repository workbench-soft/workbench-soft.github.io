import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { latest } from './kinetic-group-observer.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import { connected, link, switchTo, until } from './kinetic-smoke-helpers.ts';
import {
  tutorialNext,
  tutorialSaved,
  tutorialShot,
  tutorialStep,
  tutorialHeadingFocused,
  type TutorialWatch,
} from './kinetic-tutorial-support.ts';

export async function tutorialProgression(page: Page, watch: TutorialWatch) {
  assert.equal(await page.locator('#tutorial-next').isDisabled(), true, 'No automatic completion');
  await page.locator('#tutorial-show').click();
  await page.locator('[data-kind="beam"]').click();
  await tutorialNext(page, 'inventory', 'platform');
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await until(() => latest(watch).design.parts.some((part) => part.kind === 'beam'), 'Committed platform');
  const beam = latest(watch).design.parts.find((part) => part.kind === 'beam')!;
  await tutorialNext(page, 'platform', 'ball');
  await page.reload();
  await connected(page);
  await tutorialStep(page, 'ball');
  assert.equal(await page.locator('#tutorial-next').isDisabled(), true, 'Reload keeps current unsolved task');
  await openPanel(page, 'library');
  await page.locator('[data-kind="ball"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await tutorialNext(page, 'ball', 'move');
  await selectPart(page, beam.id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').click();
  await page.locator('#precise-y').fill(String(beam.y + 80));
  await page.locator('#apply-pose').click();
  await tutorialNext(page, 'move', 'rotate');
  assert.equal(latest(watch).design.parts.find((part) => part.id === beam.id)!.y, beam.y + 80);
  await page.locator('#rotate-left').click();
  await tutorialNext(page, 'rotate', 'run');
  assert.notEqual(latest(watch).design.parts.find((part) => part.id === beam.id)!.a, beam.a);
  await page.locator('#play').click();
  await tutorialNext(page, 'run', 'pause');
  await page.locator('#pause').click();
  await tutorialNext(page, 'pause', 'reset');
  const design = structuredClone(latest(watch).design);
  await page.locator('#reset').click();
  await tutorialNext(page, 'reset', 'connect');
  assert.deepEqual(latest(watch).design, design, 'Reset preserves the learned blueprint');
  await selectPart(page, 'tutorial-motor');
  assert.match((await page.locator('#signal-state').textContent()) ?? '', /disconnected/);
  await link(page, 'tutorial-switch', 'tutorial-motor');
  await tutorialNext(page, 'connect', 'debug');
  assert.ok(latest(watch).design.links.some((item) => item.from === 'tutorial-switch' && item.to === 'tutorial-motor'));
  await page.locator('#play').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  assert.equal(watch.signals.has('tutorial-motor'), false, 'A wire alone does not power the motor');
  assert.equal(await page.locator('#tutorial-next').isDisabled(), true, 'Debug waits for the missing signal');
  await selectPart(page, 'tutorial-switch');
  await switchTo(page, true);
  await until(() => watch.signals.has('tutorial-motor'), 'Server confirms the motor signal');
  await tutorialNext(page, 'debug', 'invite');
  await page.locator('#tutorial-show').click();
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click();
  await page.getByLabel('Invitation link', { exact: true }).waitFor();
  await page.waitForFunction(() => !(document.getElementById('tutorial-next') as HTMLButtonElement)?.disabled);
  await tutorialShot(page, 'invitation');
  await page.locator('#tutorial-next').click();
  await tutorialStep(page, 'complete');
  await tutorialHeadingFocused(page);
  await page.locator('#tutorial-return').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#tutorial-return').isDisabled(), true, 'An active run protects navigation');
  await page.locator('#pause').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await tutorialSaved(page);
  assert.equal(await page.locator('#tutorial-return').isEnabled(), true);
  await tutorialShot(page, 'completed');
}
