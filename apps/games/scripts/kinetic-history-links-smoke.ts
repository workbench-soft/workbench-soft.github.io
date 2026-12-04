import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse, historyShot } from './kinetic-history-support.ts';

export async function historyLinksSmoke(a: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('History: link removal, recreation and redo preserve exact link IDs');
  const linked = historyState(watches[0]).design;
  assert.equal(linked.links.length, 1);
  const empty = { ...linked, links: [] };
  await selectPart(a, ids[0]);
  await a.locator('#connection-picker').selectOption(linked.links[0].id);
  await historyCommit(a, watches, () => a.locator('#unlink-selected').click(), empty, 'unlink');
  await historyReverse(a, watches, 'undo', linked);
  await historyReverse(a, watches, 'redo', empty);
  await selectPart(a, ids[0]);
  await a.locator('#connect-selected').click();
  await selectPart(a, ids[1]);
  const connection = await historyCommit(a, watches, () => a.locator('#connect-selected').click(), undefined, 'link');
  const restored = connection.after.design;
  assert.equal(restored.links.length, 1);
  assert.notEqual(restored.links[0].id, linked.links[0].id, 'The new connection receives a fresh ID');
  await historyReverse(a, watches, 'undo', empty);
  await historyReverse(a, watches, 'redo', restored);

  console.log('History: disconnect and linked-part deletion restore the whole original structure atomically');
  await selectPart(a, ids[0]);
  await historyCommit(a, watches, () => a.locator('#disconnect-selected').click(), empty, 'disconnect');
  await historyReverse(a, watches, 'undo', restored);
  await historyReverse(a, watches, 'redo', empty);
  await historyReverse(a, watches, 'undo', restored);
  await selectPart(a, ids[0]);
  const deleted = {
    parts: restored.parts.filter((part) => part.id !== ids[0]),
    links: restored.links.filter((link) => link.from !== ids[0] && link.to !== ids[0]),
  };
  await historyCommit(a, watches, () => a.locator('#delete').click(), deleted, 'delete-parts');
  await historyReverse(a, watches, 'undo', restored);
  await historyReverse(a, watches, 'redo', deleted);
  await historyReverse(a, watches, 'undo', restored);
  await selectPart(a, ids[0]);
  await historyShot(a, 'linked-part-restored');
}
