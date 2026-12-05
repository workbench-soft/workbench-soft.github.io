import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { runView } from './kinetic-run-observer.ts';
import { traceStamp, traceUnchanged, type TraceWatch } from './kinetic-trace-observer.ts';
import { releaseTrace, type TraceFaults } from './kinetic-trace-route.ts';
import { closeTrace, openTrace, traceCapture, traceShot } from './kinetic-trace-support.ts';

export async function traceCancel(host: Page, viewer: Page, watches: TraceWatch[], faults: TraceFaults) {
  const original = traceStamp(watches);
  // The Worker admits one replay capture per peer every two seconds, including cancelled captures.
  // Wait after the preceding server response before exercising the next distinct transport fault.
  const waitForCaptureQuota = () => viewer.waitForTimeout(2100);
  await waitForCaptureQuota();
  faults.holdResponse = true;
  await viewer.locator('#replay-capture-current').click();
  await until(() => !!faults.held, 'The real capture response is held at the transport boundary');
  await viewer.locator('#replay-cancel').click();
  assert.match((await viewer.locator('#replay-status').textContent()) ?? '', /preparation cancelled/);
  releaseTrace(faults);
  await viewer.waitForTimeout(350);
  assert.equal(await viewer.locator('#replay-play').count(), 0, 'Late captured data cannot revive a cancelled session');
  await waitForCaptureQuota();
  faults.holdResponse = true;
  await viewer.locator('#replay-capture-current').click();
  await until(() => !!faults.held, 'Another real capture response is pending');
  await closeTrace(viewer);
  releaseTrace(faults);
  await viewer.waitForTimeout(350);
  assert.equal(await viewer.locator('#replay-dialog').count(), 0, 'A late response cannot reopen an escaped dialog');
  await openTrace(viewer);
  assert.equal(await viewer.locator('#replay-play').count(), 0);
  traceUnchanged(watches, original);
  await waitForCaptureQuota();
  faults.holdRequest = true;
  await viewer.locator('#replay-capture-current').click();
  await until(() => !!faults.held, 'The exact public capture request is held before server admission');
  await runCommit(host, watches, { t: 'step', expectedTick: runView(watches[0]).tick });
  const stepped = traceStamp(watches);
  releaseTrace(faults);
  await viewer.locator('#replay-status[role="alert"]').waitFor();
  assert.match(
    (await viewer.locator('#replay-status').textContent()) ?? '',
    /simulation changed.*Capture its current run/s,
  );
  await traceShot(viewer, 'capture-conflict');
  assert.equal(await viewer.locator('#replay-play').count(), 0);
  await waitForCaptureQuota();
  await traceCapture(viewer);
  traceUnchanged(watches, stepped);
}
