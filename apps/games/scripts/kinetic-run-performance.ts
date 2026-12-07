import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunWatch } from './kinetic-run-observer.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { runMode, runOptions } from './kinetic-run-support.ts';

async function clockMutations(page: Page) {
  return page.locator('#run-clock').evaluate(
    (node) =>
      new Promise<number>((resolve) => {
        let changes = 0;
        const observer = new MutationObserver((records) => {
          changes += records.length;
        });
        observer.observe(node, { childList: true, characterData: true, subtree: true });
        setTimeout(() => {
          observer.disconnect();
          resolve(changes);
        }, 900);
      }),
  );
}
export async function runPerformanceSmoke(a: Page, b: Page, watches: RunWatch[]) {
  await runCommit(a, watches, { t: 'speed', speed: 1 });
  await a.bringToFront();
  await a.locator('#play').click();
  await runMode([a, b], watches, 'running');
  await runOptions(a);
  const step = await a.locator('#step').elementHandle(),
    speed = await a.locator('#run-speed').elementHandle();
  assert.ok(step && speed);
  const commands = watches.map((watch) => watch.runCommands.length),
    start = watches[0].frames.length;
  const open = await clockMutations(a);
  assert.ok(open > 0 && open <= 16, 'Visible timing updates are bounded and quantized: ' + open);
  await a.locator('#run-options summary').click();
  const closed = await clockMutations(a);
  assert.equal(closed, 0, 'A closed timing panel performs no clock DOM updates');
  assert.equal(await a.locator('#step').evaluate((node, previous) => node === previous, step), true);
  assert.equal(await a.locator('#run-speed').evaluate((node, previous) => node === previous, speed), true);
  assert.ok(watches[0].frames.length - start >= 12, 'The identity check covers a live stream of actual physics frames');
  assert.deepEqual(
    watches.map((watch) => watch.runCommands.length),
    commands,
    'Live timing never sends extra run commands',
  );
  await a.locator('#pause').click();
  await runMode([a, b], watches, 'paused');
  await step.dispose();
  await speed.dispose();
  return { openClockMutations: open, closedClockMutations: closed, retainedControlNodes: true };
}
