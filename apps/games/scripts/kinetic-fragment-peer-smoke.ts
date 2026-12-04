import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse, historyUi, movedDesign } from './kinetic-history-support.ts';
import { fragmentDelete, fragmentInsert, fragmentShot, selectedFragment } from './kinetic-fragment-support.ts';

export async function fragmentPeerSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('Fragments peers: another author keeps unrelated edits while group Undo remains atomic');
  const [wa, wb] = watches;
  const source = selectedFragment(historyState(wa).design, ids.slice(0, 8));
  await selectGroup(a, ids.slice(0, 8));
  const inserted = await fragmentInsert(a, watches, source, () => a.locator('#duplicate').click(), 'duplicate-parts');
  await historyNudge(b, [wb, wa], ids[9], 'down');
  await historyReverse(a, watches, 'undo', movedDesign(inserted.before.design, [ids[9]], 0, 10));
  await historyReverse(a, watches, 'redo', movedDesign(inserted.after.design, [ids[9]], 0, 10));
  const clone = inserted.fragment.parts[3].id;
  const beforeABA = historyState(wa).design;
  await historyNudge(b, [wb, wa], clone, 'right');
  await historyNudge(b, [wb, wa], clone, 'left');
  assert.deepEqual(historyState(wa).design, beforeABA);
  assert.equal(historyView(wa).undo?.canApply, false, 'A peer ABA cannot revive a stale fragment inverse');
  await historyUi(a, wa);
  const count = wa.commands.length;
  await a.locator('#board').press('ControlOrMeta+z');
  await paint(a);
  assert.equal(wa.commands.length, count);
  await fragmentDelete(
    a,
    watches,
    inserted.fragment.parts.map((part) => part.id),
  );
  const spare = await fragmentPlace(a, watches, 'domino', 1000, 550);
  const original = historyState(wa).design;
  const deletion = await fragmentDelete(a, watches, ids.slice(0, 8));
  await historyNudge(b, [wb, wa], spare, 'down');
  await historyReverse(a, watches, 'undo', movedDesign(original, [spare], 0, 10));
  await historyReverse(a, watches, 'redo', movedDesign(deletion.after.design, [spare], 0, 10));
  await historyNudge(b, [wb, wa], ids[9], 'down');
  assert.equal(historyView(wa).undo?.canApply, false, 'A changed external endpoint blocks restoring removed links');
  await historyUi(a, wa);
  await fragmentShot(a, 'peer-conflict');
  assert.equal(deletion.before.design.parts.length, original.parts.length);
  assert.equal(historyState(wa).design.parts.length, 3);
}
