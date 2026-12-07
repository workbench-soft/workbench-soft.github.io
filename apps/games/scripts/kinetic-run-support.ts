import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunSpeed } from '../src/shared/machine-run-control-command.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { closePanels, visibleControl } from './kinetic-panel-smoke-support.ts';
import { historySaved } from './kinetic-history-ui-support.ts';
import { runState, runView, type RunWatch } from './kinetic-run-observer.ts';

export const runIdle = (page: Page) =>
  page.locator('#reset:not([disabled]):not([aria-disabled="true"])').waitFor({ state: 'attached' });
export async function runReady(page: Page, watch: RunWatch) {
  await connected(page);
  await until(() => !!watch.current && !!runState(watch).history, 'The room supplies run and history state');
  assert.equal(runState(watch).runProtocol, 1);
  assert.deepEqual(runState(watch).runCapabilities, ['step', 'speed']);
  await historySaved(page);
  await runIdle(page);
}
export async function runOptions(page: Page) {
  await closePanels(page);
  const details = page.locator('#run-options');
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  await visibleControl(page, page.locator('#run-speed'));
  await page.locator('#run-clock span').waitFor();
}
export async function chooseRunSpeed(page: Page, speed: RunSpeed) {
  await runOptions(page);
  await page.locator('#run-speed').selectOption(String(speed));
}
export async function runMode(pages: Page[], watches: RunWatch[], phase: string) {
  await until(() => watches.every((watch) => runView(watch).phase === phase), 'Every peer receives ' + phase);
  for (const page of pages)
    await page.waitForFunction((expected) => {
      const pending = document.querySelector('.transport-main')?.getAttribute('aria-busy') === 'true';
      return document.getElementById('mode')?.textContent === (pending ? 'SAVING…' : expected);
    }, phase.toUpperCase());
}
export async function resetRun(page: Page, pages: Page[], watches: RunWatch[]) {
  await runIdle(page);
  const revision = watches[0].current!.rev;
  await closePanels(page);
  await page.locator('#reset').click();
  await until(() => watches.every((watch) => watch.current?.rev === revision + 1), 'Reset reaches all peers');
  await runMode(pages, watches, 'edit');
  for (const watch of watches)
    assert.deepEqual(
      { tick: runView(watch).tick, speed: runView(watch).speed, runId: runView(watch).runId },
      { tick: 0, speed: 1, runId: undefined },
    );
  await runIdle(page);
}
export async function runShot(page: Page, name: string) {
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-run-' + name + '.png' });
}
