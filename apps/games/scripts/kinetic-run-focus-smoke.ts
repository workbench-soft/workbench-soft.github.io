import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunFaults } from './kinetic-run-fault-route.ts';
import { runView, type RunWatch } from './kinetic-run-observer.ts';
import { runIdle, runOptions } from './kinetic-run-support.ts';
import { until } from './kinetic-smoke-helpers.ts';

export async function runSpeedFocusSmoke(page: Page, watch: RunWatch, faults: RunFaults) {
  await runOptions(page);
  const speed = page.locator('#run-speed');
  const before = { ...runView(watch) },
    start = watch.runCommands.length;
  faults.hold = true;
  try {
    await speed.press('Home');
    await until(() => !!faults.held, 'A native speed key stages one held command');
    assert.deepEqual(faults.held!.command.op, { t: 'speed', speed: 0.25 });
    await page.waitForFunction(() => document.getElementById('run-speed')?.getAttribute('aria-disabled') === 'true');
    assert.equal(await speed.isDisabled(), false, 'Pending speed retains native keyboard focus');
    assert.equal(await speed.evaluate((node) => node === document.activeElement), true);
    await speed.press('End');
    assert.equal(await speed.inputValue(), String(before.speed), 'A blocked key restores the committed value');
    assert.equal(watch.runCommands.length, start + 1, 'Pending keys send no second command');
    faults.held!.release();
    await runIdle(page);
    await until(() => runView(watch).controlRev === before.controlRev + 1, 'The held speed commits once');
    assert.equal(await speed.inputValue(), '0.25');
    assert.equal(await speed.evaluate((node) => node === document.activeElement), true);
    assert.equal(watch.runCommands.length, start + 1);
  } finally {
    faults.hold = false;
    faults.held = undefined;
  }
}
