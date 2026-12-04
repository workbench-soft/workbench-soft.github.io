import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { historyAtomic, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReady, historyReverse } from './kinetic-history-support.ts';
import { portActivate, portDestination, portStart, portShot } from './kinetic-port-support.ts';
import type { PortFaults } from './kinetic-port-fault-route.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

export async function portReload(page: Page, watch: HistoryWatch, saved = true) {
  const states = watch.states.length,
    actors = watch.actors.length;
  await page.reload();
  await connected(page);
  await until(
    () => watch.states.length > states && watch.actors.length > actors,
    'A fresh authenticated socket supplies state',
  );
  if (saved) await historyReady(page, watch);
}

export async function portReplaySmoke(page: Page, watches: HistoryWatch[], faults: PortFaults, ids: PortFixture) {
  console.log('Ports: lost connection ACK, reload while protocol is unavailable and exact durable replay');
  await portStart(page, ids.third, 'signal-out');
  await portDestination(page, ids.gate, 'signal-in');
  const before = historyState(watches[0]),
    starts = watches.map((watch) => watch.states.length);
  faults.dropAck = true;
  await portActivate(page, '#connect-selected');
  await until(
    () => faults.dropped && watches.every((watch) => historyState(watch).rev === before.rev + 1),
    'One connection commits while its receipt is withheld',
  );
  const original = faults.original;
  assert.ok(original?.commandId);
  const expected = historyState(watches[0]).design;
  const added = expected.links.filter((link) => !before.design.links.some((old) => old.id === link.id));
  assert.equal(added.length, 1);
  historyAtomic(before, expected, watches, starts);
  const count = watches[0].commands.length;
  await portReload(page, watches[0], false);
  await page.locator('#save-status[data-status="unsupported"]').waitFor({ state: 'attached' });
  await page.waitForTimeout(200);
  assert.equal(watches[0].commands.length, count, 'Unsupported protocol retains the durable edit without raw fallback');
  faults.dropAck = false;
  faults.unsupported = false;
  await portReload(page, watches[0]);
  await until(
    () => watches[0].acknowledgements.includes(original.commandId!),
    'The original connection receipt is recovered',
  );
  const copies = watches[0].commands.filter((command) => command.commandId === original.commandId);
  assert.ok(copies.length >= 2);
  for (const copy of copies)
    assert.deepEqual(copy, original, 'Replay preserves the named endpoint and command envelope');
  historyAtomic(before, expected, watches, starts);
  assert.equal(historyState(watches[0]).design.links.filter((link) => link.id === added[0].id).length, 1);
  await portShot(page, 'connection-replay-recovered');
  await historyReverse(page, watches, 'undo', before.design);
}
