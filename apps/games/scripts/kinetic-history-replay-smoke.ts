import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import type { HistoryFaults } from './kinetic-history-fault-route.ts';
import { historyAtomic, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReady, historyReverse, historyShot } from './kinetic-history-support.ts';

export async function historyReplaySmoke(
  guest: Page,
  watches: HistoryWatch[],
  faults: HistoryFaults,
  expected: Blueprint,
) {
  console.log('History recovery: commit Undo once, lose its ACK and withhold history capability');
  const watch = watches[0];
  const before = historyState(watch);
  const head = historyView(watch).undo;
  assert.ok(head?.canApply);
  const starts = watches.map((item) => item.states.length);
  const peerCommands = watches.slice(1).map((item) => item.commands.length);
  faults.dropUndo = true;
  await openPanel(guest, 'inspector');
  await guest.locator('#inspector-history-undo').click();
  await until(
    () => faults.dropped && watches.every((item) => historyState(item).rev === before.rev + 1),
    'Undo applies once while its receipt is lost',
  );
  const original = faults.original;
  assert.ok(original?.commandId);
  assert.equal(original.expectedRev, before.rev);
  assert.deepEqual(original.edit, { t: 'history-undo', id: head.id });
  historyAtomic(before, expected, watches, starts);
  for (const id of ['inspector-history-undo', 'inspector-history-redo'])
    assert.equal(await guest.locator('#' + id).isDisabled(), true, 'Pending history disables another reversal');
  await guest.reload();
  await connected(guest);
  await guest.locator('#save-status[data-status="waiting"]').waitFor({ state: 'attached' });
  const beforeUnsupported = watch.commands.length;
  await guest.locator('#board').press('ControlOrMeta+z');
  await paint(guest);
  await guest.waitForTimeout(200);
  assert.equal(watch.commands.length, beforeUnsupported, 'Capability loss holds the original envelope without replay');
  assert.equal(watch.commands.filter((command) => command.commandId === original.commandId).length, 1);
  assert.deepEqual(historyState(watch).design, expected);

  console.log('History recovery: capability return replays the exact envelope and original receipt');
  faults.unsupported = false;
  await guest.reload();
  await historyReady(guest, watch);
  await until(
    () =>
      watch.acknowledgements.includes(original.commandId!) &&
      watch.commands.filter((command) => command.commandId === original.commandId).length >= 2,
    'Reload recovers the original history receipt',
  );
  for (const command of watch.commands.filter((entry) => entry.commandId === original.commandId))
    assert.deepEqual(command, original, 'Replay retains command ID, target history ID and expected revision');
  historyAtomic(before, expected, watches, starts);
  assert.equal(historyView(watch).undoCount, 0);
  assert.equal(historyView(watch).redoCount, 1);
  assert.equal(historyView(watch).redo?.id, head.id);
  assert.deepEqual(
    watches.slice(1).map((item) => item.commands.length),
    peerCommands,
  );
  assert.deepEqual(watch.rejected, []);
  await openPanel(guest, 'inspector');
  await guest.locator('#history-status').scrollIntoViewIfNeeded();
  await historyShot(guest, 'lost-ack-reload');
  await historyReverse(guest, watches, 'redo', before.design);
  console.log('History recovery passed: one inverse revision, exact replay, retained redo and no peer overwrite.');
}
