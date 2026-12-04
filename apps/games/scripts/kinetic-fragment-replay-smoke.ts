import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { groupIds, selectGroup } from './kinetic-group-support.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyAtomic, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import type { FragmentFaults } from './kinetic-fragment-fault-route.ts';
import { fragmentReady, fragmentShot, selectedFragment } from './kinetic-fragment-support.ts';
import { pasteFragmentText } from './kinetic-fragment-text-paste.ts';

export async function fragmentReplaySmoke(page: Page, watches: HistoryWatch[], faults: FragmentFaults, ids: string[]) {
  console.log('Fragments replay: commit once, lose ACK, reload while unsupported, then replay exact generated IDs');
  const watch = watches[0];
  await selectGroup(page, ids);
  const before = historyState(watch);
  const starts = watches.map((item) => item.states.length);
  faults.dropInsert = true;
  await pasteFragmentText(page, selectedFragment(before.design, ids));
  await until(
    () => faults.dropped && watches.every((item) => historyState(item).rev === before.rev + 1),
    'One insertion committed with its ACK withheld',
  );
  const original = faults.original;
  assert.ok(original?.commandId);
  const fragment = (original.edit as { fragment: Blueprint }).fragment;
  const expected = {
    parts: [...before.design.parts, ...fragment.parts],
    links: [...before.design.links, ...fragment.links],
  };
  historyAtomic(before, expected, watches, starts);
  assert.deepEqual(await groupIds(page), ids.toSorted(), 'Unacknowledged insertion does not steal the selection');
  const count = watch.commands.length;
  await page.locator('#board').press('ControlOrMeta+d');
  await page.locator('#board').press('Delete');
  await paint(page);
  assert.equal(watch.commands.length, count, 'Pending bulk operation prevents another mutation');
  await page.reload();
  await connected(page);
  await page.locator('#save-status[data-status="waiting"]').waitFor({ state: 'attached' });
  await page.waitForTimeout(200);
  assert.equal(watch.commands.length, count, 'Capability loss holds the durable insertion without raw fallback');
  faults.unsupported = false;
  await page.reload();
  await fragmentReady(page, watch);
  await until(() => watch.acknowledgements.includes(original.commandId!), 'Original insertion receipt recovered');
  const copies = watch.commands.filter((command) => command.commandId === original.commandId);
  assert.ok(copies.length >= 2);
  for (const copy of copies)
    assert.deepEqual(copy, original, 'Replay keeps UUID, expected revision and every inserted ID');
  historyAtomic(before, expected, watches, starts);
  assert.equal(new Set(historyState(watch).design.parts.map((part) => part.id)).size, expected.parts.length);
  assert.deepEqual(watch.rejected, []);
  await fragmentShot(page, 'lost-ack-recovered');
  await historyReverse(page, watches, 'undo', before.design);
  await historyReverse(page, watches, 'redo', expected);
  await historyReverse(page, watches, 'undo', before.design);
}
