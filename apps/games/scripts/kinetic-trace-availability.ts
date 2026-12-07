import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { runCommit } from './kinetic-run-commit.ts';
import { runMode } from './kinetic-run-support.ts';
import { openTrace, closeTrace, traceShot } from './kinetic-trace-support.ts';
import type { TraceWatch } from './kinetic-trace-observer.ts';

export async function traceAvailability(host: Page, viewer: Page, watches: TraceWatch[]) {
  await openTrace(viewer);
  assert.equal(await viewer.locator('#replay-capture-current').isDisabled(), true);
  assert.match((await viewer.locator('#replay-capture-help').textContent()) ?? '', /Run or Step/);
  await runCommit(host, watches, { t: 'step', expectedTick: 0 });
  await viewer.locator('#replay-capture-current:enabled').waitFor();
  await host.locator('#play').click();
  await runMode([host, viewer], watches, 'running');
  await viewer.waitForFunction(() => document.getElementById('replay-capture-help')?.textContent?.startsWith('Pause'));
  assert.equal(await viewer.locator('#replay-capture-current').isDisabled(), true);
  await traceShot(viewer, 'capture-running-reason');
  await host.locator('#pause').click();
  await runMode([host, viewer], watches, 'paused');
  await viewer.locator('#replay-capture-current:enabled').waitFor();
  await closeTrace(viewer);
  assert.deepEqual(
    watches.flatMap((watch) => watch.sent.filter((value) => value.t === 'inspect-subscribe')),
    [],
  );
}
