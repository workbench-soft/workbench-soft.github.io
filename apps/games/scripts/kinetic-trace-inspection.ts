import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { runMode } from './kinetic-run-support.ts';
import { traceDetails, traceShot, openTrace, closeTrace } from './kinetic-trace-support.ts';
import { inspectionPackets, lastInspection, privatePackets, type TraceWatch } from './kinetic-trace-observer.ts';
import type { TraceIds } from './kinetic-trace-fixture.ts';

export async function traceInspection(host: Page, viewer: Page, watches: TraceWatch[], ids: TraceIds) {
  const watch = watches[1];
  assert.deepEqual(watches.flatMap(inspectionPackets), [], 'Inspection sends nothing until enabled');
  await selectPart(viewer, ids.ball);
  await traceDetails(viewer, 'inspection');
  assert.equal(await viewer.locator('#inspection-enabled').isChecked(), false);
  await viewer.locator('#inspection-enabled').check();
  await until(() => lastInspection(watch)?.observation?.id === ids.ball, 'Viewer privately inspects the selected ball');
  await host.locator('#play').click();
  await runMode([host, viewer], watches, 'running');
  await viewer.bringToFront();
  await viewer.locator('.inspection-readout').waitFor();
  const start = performance.now(),
    first = inspectionPackets(watch).length;
  await viewer.waitForTimeout(2200);
  const elapsed = performance.now() - start,
    packets = inspectionPackets(watch).slice(first);
  assert.ok(packets.length >= 5, 'The rate check covers sustained actual physics observations');
  assert.ok(
    packets.length <= Math.ceil(elapsed / 250) + 1,
    'Private packets stay within the 4 Hz window plus its boundary',
  );
  assert.ok(
    packets.every((packet) => packet.bytes <= 1536),
    'Each inspection packet obeys the byte budget',
  );
  await host.locator('#pause').click();
  await runMode([host, viewer], watches, 'paused');
  await viewer.bringToFront();
  await until(
    () => !!lastInspection(watch)?.observation?.contacts.some((c) => c.id === ids.floor),
    'Real floor contacts arrive',
  );
  assert.match((await viewer.locator('.inspection-readout').textContent()) ?? '', /Velocity X.*Velocity Y/s);
  for (const name of ['Speed', 'Direction'])
    await viewer.locator('.inspection-readout').getByText(name, { exact: true }).waitFor();
  await traceShot(viewer, 'private-ball-contacts');
  const beforeSelection = watch.sent.length;
  await selectPart(viewer, ids.timer);
  await until(() => lastInspection(watch)?.observation?.id === ids.timer, 'Selection changes the private observation');
  await viewer.locator('.inspection-readout').getByText('Timer remaining', { exact: true }).waitFor();
  assert.ok(
    watch.sent.slice(beforeSelection).some((packet) => packet.t === 'inspect-subscribe' && packet.partId === null),
  );
  assert.ok(watch.sent.slice(beforeSelection).some((packet) => packet.partId === ids.timer));
  assert.ok(
    (await viewer.locator('.inspection-chain li').count()) >= 2,
    'Timer shows its actual upstream signal chain',
  );
  await traceShot(viewer, 'private-timer-signal');
  await selectPart(viewer, ids.source);
  await until(() => lastInspection(watch)?.observation?.id === ids.source, 'Source inspection follows selection');
  assert.equal(lastInspection(watch)?.observation?.switchOn, true);
  await viewer.locator('.inspection-readout').getByText('Live switch', { exact: true }).waitFor();
  await viewer.locator('#inspection-overlay').uncheck();
  assert.equal(await viewer.locator('#inspection-overlay').isChecked(), false);
  await openTrace(viewer);
  assert.equal(watch.sent.findLast((packet) => packet.t === 'inspect-subscribe')?.partId, null);
  await closeTrace(viewer);
  await until(
    () => watch.sent.findLast((packet) => packet.t === 'inspect-subscribe')?.partId === ids.source,
    'Closing replay resumes requested inspection',
  );
  await viewer.locator('#inspection-enabled').uncheck();
  await viewer.waitForTimeout(350);
  const disabled = inspectionPackets(watch).length;
  await viewer.waitForTimeout(600);
  assert.equal(inspectionPackets(watch).length, disabled, 'Unsubscribed inspection stops private packets');
  assert.equal(watch.sent.findLast((packet) => packet.t === 'inspect-subscribe')?.partId, null);
  assert.deepEqual(
    privatePackets(watches[0]),
    [],
    'The unsubscribed host receives no private inspection or replay payload',
  );
  return {
    milliseconds: elapsed,
    packets: packets.length,
    maximumBytes: Math.max(...packets.map((packet) => packet.bytes)),
  };
}
