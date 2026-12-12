import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { expectGroup, selectGroup } from './kinetic-group-support.ts';
import { groupCopyFault } from './kinetic-history-group-fault.ts';
import { assertGroupCopy } from './kinetic-history-group-support.ts';
import {
  emptyHistoryWatch,
  historyAtomic,
  historyState,
  historyView,
  type HistoryWatch,
} from './kinetic-history-observer.ts';
import { historyReady, historyReverse, historyShot } from './kinetic-history-support.ts';

export async function historyGroupReplay(source: Page, peers: HistoryWatch[], ids: string[]) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const guest = await context.newPage();
  const watch = emptyHistoryWatch();
  const faults = await groupCopyFault(guest, watch);
  const errors: string[] = [];
  guest.on('pageerror', (error) => errors.push(error.message));
  try {
    console.log('Group copy recovery: retain an unacknowledged transaction across capability loss and reload');
    await joinFreeWorkshop(source, guest);
    await historyReady(guest, watch);
    await selectGroup(guest, ids);
    const before = historyState(watch);
    const watches = [watch, ...peers];
    const starts = watches.map((item) => item.states.length);
    const peerCommands = peers.map((item) => item.commands.length);
    await guest.locator('#duplicate').click();
    await until(
      () => faults.dropped && watches.every((item) => historyState(item).rev === before.rev + 1),
      'The complete copy reaches every peer despite its lost acknowledgement',
    );
    const original = faults.original;
    assert.ok(original?.commandId);
    const copied = historyState(watch).design;
    assertGroupCopy(before.design, copied, original, ids);
    await paint(guest);
    await expectGroup(guest, ids);
    historyAtomic(before, copied, watches, starts);
    assert.equal(historyView(watch).undoCount, 1);

    await guest.reload();
    await connected(guest);
    await guest.locator('#save-status[data-status="waiting"]').waitFor({ state: 'attached' });
    await until(() => faults.resumeRequests > 0, 'Legacy room ignores the resume handshake');
    await selectGroup(guest, ids);
    assert.equal(await guest.locator('#duplicate').isDisabled(), true);
    assert.equal(await guest.locator('#delete').isDisabled(), true);
    const held = watch.commands.length;
    await guest.locator('#board').press('Delete');
    await paint(guest);
    assert.equal(watch.commands.length, held, 'Unsupported group actions never fall back to legacy edits');
    assert.equal(watch.commands.filter((command) => command.commandId === original.commandId).length, 1);

    faults.unsupported = false;
    await guest.reload();
    await historyReady(guest, watch);
    await until(
      () => watch.acknowledgements.includes(original.commandId!) && watch.commands.length >= held + 1,
      'Capability return recovers the original group receipt',
    );
    assert.ok(faults.resumeRequests >= 2, 'Both reconnects negotiate before legacy replay');
    for (const command of watch.commands.filter((entry) => entry.commandId === original.commandId))
      assert.deepEqual(command, original, 'Replay retains original IDs, bases, displacement and expected revision');
    historyAtomic(before, copied, watches, starts);
    assert.equal(historyView(watch).undoCount, 1, 'Reload creates neither a second copy nor a second history entry');
    assert.equal(historyView(watch).undo?.id, original.commandId);
    assert.deepEqual(
      peers.map((item) => item.commands.length),
      peerCommands,
    );
    assert.deepEqual(watch.rejected, []);
    await expectGroup(guest, []);
    await historyShot(guest, 'group-copy-recovered');
    await historyReverse(guest, watches, 'undo', before.design);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('Group copy recovery failed:', error, watch.states.at(-1), watch.commands.slice(-4));
    await historyShot(guest, 'group-copy-recovery-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
