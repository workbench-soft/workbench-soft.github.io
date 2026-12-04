import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyAtomic, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import type { ArrangeFaults } from './kinetic-arrange-fault-route.ts';
import { arrangeReady, arrangeShot, openArrange } from './kinetic-arrange-support.ts';
import { assertArrangement } from './kinetic-arrange-shape.ts';

export async function arrangeReplaySmoke(page: Page, watches: HistoryWatch[], faults: ArrangeFaults, ids: string[]) {
  console.log('Arrange: lost ACK, immutable persisted replay, unsupported hold and exact history restoration');
  await selectGroup(page, ids);
  await openArrange(page);
  const before = historyState(watches[0]),
    starts = watches.map((watch) => watch.states.length);
  const operation = { t: 'rotate', angle: Math.PI / 12 } as const;
  const button = await page.locator('#rotate-selection-right').elementHandle();
  assert.ok(button);
  faults.drop = true;
  await page.locator('#rotate-selection-right').click();
  await until(
    () => faults.dropped && watches.every((watch) => historyState(watch).rev === before.rev + 1),
    'One complete arrangement commits while its acknowledgement is withheld',
  );
  const original = faults.original;
  assert.ok(original?.commandId);
  const expected = historyState(watches[0]).design;
  assertArrangement(before.design, expected, ids, operation);
  historyAtomic(before, expected, watches, starts);
  assert.equal(
    await button.evaluate((node) => node.isConnected && node === document.activeElement),
    true,
    'Pending feedback retains the native button and its focus',
  );
  const count = watches[0].commands.length;
  await page.locator('#board').press('r');
  await paint(page);
  assert.equal(watches[0].commands.length, count, 'Pending rotation blocks a second arrangement');
  await page.reload();
  await connected(page);
  await page.locator('#save-status[data-status="waiting"]').waitFor({ state: 'attached' });
  await page.waitForTimeout(200);
  assert.equal(watches[0].commands.length, count, 'Capability loss holds the command without legacy fallback');
  faults.unsupported = false;
  await page.reload();
  await arrangeReady(page, watches[0]);
  await until(() => watches[0].acknowledgements.includes(original.commandId!), 'Original receipt is recovered');
  const copies = watches[0].commands.filter((command) => command.commandId === original.commandId);
  assert.ok(copies.length >= 2);
  for (const copy of copies)
    assert.deepEqual(copy, original, 'UUID, expected revision, full bases and operation stay immutable');
  historyAtomic(before, expected, watches, starts);
  assert.ok(watches[0].commands.every((command) => command.t !== 'arrange-parts'));
  await arrangeShot(page, 'lost-ack-recovered');
  await historyReverse(page, watches, 'undo', before.design);
  await historyReverse(page, watches, 'redo', expected);
  await historyReverse(page, watches, 'undo', before.design);
  await button.dispose();
}
