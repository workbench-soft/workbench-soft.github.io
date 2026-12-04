import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse } from './kinetic-history-support.ts';
import { paint, selectPart } from './kinetic-panel-smoke-support.ts';
import {
  portActivate,
  portDestination,
  portEndpoint,
  portSelect,
  portShot,
  portStart,
} from './kinetic-port-support.ts';
import { portCommit } from './kinetic-port-commit.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

export async function portLinksSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: PortFixture) {
  console.log('Ports: native explicit RESET, input-first SET, exact history, individual removal and peer occupancy');
  await portStart(a, ids.source, 'signal-out');
  await portDestination(a, ids.latch, 'reset');
  assert.match((await a.locator('#connection-preview').textContent()) ?? '', /Signal OUT → RESET input.*Distance/);
  await portShot(a, 'named-reset-preview');
  const reset = await portCommit(a, watches);
  assert.deepEqual(reset.command.edit, { t: 'link', from: ids.source, to: ids.latch, targetPort: 'reset' });
  assert.equal(reset.link.targetPort, 'reset');
  await historyReverse(a, watches, 'undo', reset.before.design);
  await historyReverse(a, watches, 'redo', reset.after.design);
  await portStart(b, ids.latch, 'set', 'touch');
  await portDestination(b, ids.peer, 'signal-out', 'touch');
  const set = await portCommit(b, [watches[1], watches[0]], 'touch');
  assert.deepEqual(set.command.edit, { t: 'link', from: ids.peer, to: ids.latch, targetPort: 'set' });
  assert.equal(set.link.targetPort, 'set', 'Input-first selection preserves canonical wire direction');
  await selectPart(a, ids.latch);
  await portSelect(a, '#connection-picker', set.link.id);
  const removed = await historyCommit(
    a,
    watches,
    () => portActivate(a, '#unlink-selected'),
    {
      ...set.after.design,
      links: set.after.design.links.filter((link) => link.id !== set.link.id),
    },
    'unlink',
  );
  assert.equal(removed.after.design.links[0].id, reset.link.id, 'Removing SET preserves RESET and its identity');
  assert.equal(await a.locator('#unlink-selected').evaluate((node) => node === document.activeElement), true);
  await portStart(a, ids.third, 'signal-out');
  await portDestination(a, ids.latch, 'set');
  await portStart(b, ids.peer, 'signal-out', 'touch');
  await portDestination(b, ids.latch, 'set', 'touch');
  await portCommit(b, [watches[1], watches[0]], 'touch');
  await a.locator('#connection-reason').filter({ hasText: 'SET input is full' }).waitFor();
  assert.equal(await a.locator('#connect-selected').isDisabled(), true);
  assert.equal(
    await a
      .locator('#connection-target')
      .evaluate(
        (node, value) => [...(node as HTMLSelectElement).options].some((option) => option.value === value),
        portEndpoint(ids.latch, 'set'),
      ),
    false,
  );
  const count = watches[0].commands.length;
  await portActivate(a, '#connect-selected');
  await paint(a);
  assert.equal(watches[0].commands.length, count, 'The stale port action sends no command after a peer fills it');
  assert.equal(historyState(watches[0]).design.links.length, 2);
  await portShot(a, 'peer-port-occupied');
}
