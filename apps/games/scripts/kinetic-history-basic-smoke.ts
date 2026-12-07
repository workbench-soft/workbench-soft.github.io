import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse, historyShot, movedDesign } from './kinetic-history-support.ts';

export async function historyBasicSmoke(a: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('History: native placement undo/redo restores the original ID and clears redo on a new branch');
  const initial = historyState(watches[0]).design;
  await openPanel(a, 'library');
  await a.locator('[data-kind="domino"]').click();
  await openPanel(a, 'inspector');
  const placed = await historyCommit(a, watches, () => a.locator('#place-center').click(), undefined, 'put');
  assert.equal(placed.after.design.parts.length, initial.parts.length + 1);
  await historyReverse(a, watches, 'undo', initial);
  await historyReverse(a, watches, 'redo', placed.after.design);
  await historyReverse(a, watches, 'undo', initial);
  assert.equal(historyView(watches[0]).redo?.id, placed.command.commandId);

  console.log('History: linked group translation is one reversible authoritative operation');
  await selectGroup(a, ids.slice(0, 2));
  const moved = movedDesign(initial, ids.slice(0, 2), 10, 0);
  const group = await historyCommit(a, watches, () => a.locator('#move-right').click(), moved, 'translate-parts');
  assert.equal(historyView(watches[0]).redoCount, 0, 'A new authored edit clears only that author redo branch');
  assert.equal(historyView(watches[0]).undo?.id, group.command.commandId);
  await historyReverse(a, watches, 'undo', initial);
  await historyReverse(a, watches, 'redo', moved);
  await historyShot(a, 'group-redo');

  console.log('History: settings undo removes an introduced setting and redo restores its exact value');
  await selectPart(a, ids[0]);
  const field = a.locator('#part-setting');
  const apply = a.locator('#part-settings-panel form').first().getByRole('button', { name: 'Apply setting' });
  const commandCount = watches[0].commands.length;
  const revision = historyState(watches[0]).rev;
  await field.fill('1,2.3');
  await apply.click();
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  assert.equal(await field.evaluate((node) => node === document.activeElement), true);
  await field.fill('3,0');
  await apply.click();
  assert.equal(await a.locator('#part-setting-status').textContent(), 'Setting has not changed.');
  await paint(a);
  assert.equal(await field.inputValue(), '3');
  assert.equal(watches[0].commands.length, commandCount, 'Invalid and unchanged settings never send edits');
  assert.ok(watches.every((watch) => historyState(watch).rev === revision));
  await field.fill('2,25');
  const setting = {
    ...moved,
    parts: moved.parts.map((part) => (part.id === ids[0] ? { ...part, driveSpeed: 2.25 } : part)),
  };
  await historyCommit(
    a,
    watches,
    () => apply.click(),
    setting,
    'edit',
  );
  await historyReverse(a, watches, 'undo', moved);
  await historyReverse(a, watches, 'redo', setting);
  await historyReverse(a, watches, 'undo', moved);
}
