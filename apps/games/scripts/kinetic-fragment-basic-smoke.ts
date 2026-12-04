import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { fragmentDelete, fragmentInsert, fragmentShot, selectedFragment } from './kinetic-fragment-support.ts';

export async function fragmentBasicSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('Fragments: native Duplicate and Delete preserve internal fields and restore every incident link');
  const original = historyState(watches[0]).design;
  const source = selectedFragment(original, ids);
  await selectGroup(page, ids);
  const copy = await fragmentInsert(page, watches, source, () => page.locator('#duplicate').click(), 'duplicate-parts');
  assert.equal(copy.dx, 24);
  assert.equal(copy.dy, 24);
  await fragmentShot(page, 'mixed-duplicate');
  await historyReverse(page, watches, 'undo', original);
  await historyReverse(page, watches, 'redo', copy.after.design);
  await historyReverse(page, watches, 'undo', original);
  const deleted = await fragmentDelete(page, watches, ids, () => page.locator('#board').press('Delete'));
  assert.equal(deleted.after.design.parts.length, 2);
  assert.equal(deleted.after.design.links.length, 0, 'Deleting the fragment removes its two external links too');
  await historyReverse(page, watches, 'undo', original);
  await historyReverse(page, watches, 'redo', deleted.after.design);
  await historyReverse(page, watches, 'undo', original);
  await selectGroup(page, ids);
  const keyboard = await fragmentInsert(
    page,
    watches,
    source,
    () => page.locator('#board').press('ControlOrMeta+d'),
    'duplicate-parts',
  );
  assert.equal(keyboard.dx, 24);
  assert.equal(keyboard.dy, 24);
  await fragmentDelete(
    page,
    watches,
    keyboard.fragment.parts.map((part) => part.id),
    () => page.locator('#board').press('Backspace'),
  );
  assert.deepEqual(historyState(watches[0]).design, original);
  await fragmentShot(page, 'mixed-restored');
}
