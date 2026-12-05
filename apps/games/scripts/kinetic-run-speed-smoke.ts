import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunSpeed } from '../src/shared/machine-run-control-command.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';
import { runView, type RunWatch } from './kinetic-run-observer.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { resetRun, runMode, runOptions } from './kinetic-run-support.ts';

export async function measuredRunRate(watch: RunWatch, speed: RunSpeed) {
  const epoch = runView(watch).controlRev,
    start = watch.frames.length;
  await until(() => watch.frames.slice(start).some((frame) => frame.controlRev === epoch), 'A running frame arrives');
  const first = watch.frames.slice(start).find((frame) => frame.controlRev === epoch)!;
  await until(
    () => watch.frames.at(-1)!.elapsedMs - first.elapsedMs >= 5000,
    'A bounded interval measures the selected rate',
  );
  const last = watch.frames.at(-1)!;
  const elapsedMs = last.elapsedMs - first.elapsedMs,
    ticks = last.tick - first.tick;
  assert.equal(last.controlRev, epoch);
  const expectedTicks = (elapsedMs * 60 * speed) / 1000;
  // Native browser scheduling has bounded frame jitter; keep the measured rate within 5%.
  assert.ok(
    Math.abs(ticks - expectedTicks) <= Math.max(2, expectedTicks * 0.05),
    JSON.stringify({ speed, elapsedMs, ticks }),
  );
  return { speed, elapsedMs, ticks };
}
export async function runSpeedSmoke(a: Page, b: Page, watches: RunWatch[]) {
  const measured = [];
  for (const speed of [0.25, 0.5, 1, 2] as const) {
    await resetRun(a, [a, b], watches);
    await runCommit(a, watches, { t: 'speed', speed });
    await runOptions(b);
    await b.waitForFunction(
      (value) => (document.getElementById('run-speed') as HTMLSelectElement)?.value === value,
      String(speed),
    );
    await closePanels(a);
    await a.locator('#play').click();
    await runMode([a, b], watches, 'running');
    assert.equal(await a.locator('#step').isDisabled(), true);
    measured.push(await measuredRunRate(watches[0], speed));
    if (speed !== 2) {
      await a.locator('#pause').click();
      await runMode([a, b], watches, 'paused');
    }
  }
  const prior = runView(watches[0]);
  const changed = await runCommit(b, [watches[1], watches[0]], { t: 'speed', speed: 0.5 });
  assert.equal(changed.after.phase, 'running');
  assert.equal(changed.after.runId, prior.runId, 'A running speed change preserves the run');
  assert.ok(changed.after.tick >= prior.tick, 'Changing speed does not rewind completed physics');
  measured.push(await measuredRunRate(watches[0], 0.5));
  await a.locator('#pause').click();
  await runMode([a, b], watches, 'paused');
  return measured;
}
