import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { constructionBlocker } from '../src/shared/machine-construction-blocker.ts';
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
  assert.equal(constructionBlocker(copy.before.design, copy.fragment.parts), undefined);
  assert.ok(Math.hypot(copy.dx, copy.dy) > 0);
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
  assert.equal(keyboard.dx, copy.dx);
  assert.equal(keyboard.dy, copy.dy);
  assert.equal(constructionBlocker(keyboard.before.design, keyboard.fragment.parts), undefined);
  await fragmentDelete(
    page,
    watches,
    keyboard.fragment.parts.map((part) => part.id),
    () => page.locator('#board').press('Backspace'),
  );
  assert.deepEqual(historyState(watches[0]).design, original);
  await fragmentShot(page, 'mixed-restored');
}
