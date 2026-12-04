import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse, historyShot, historyUi } from './kinetic-history-support.ts';

export async function historyKeyboardSmoke(a: Page, watches: HistoryWatch[], id: string) {
  console.log('History keyboard: canvas Undo/Redo shortcuts and native text-field undo are separate');
  const move = await historyNudge(a, watches, id, 'up');
  const board = a.locator('#board');
  await historyReverse(a, watches, 'undo', move.before.design, () => board.press('ControlOrMeta+z'));
  await historyReverse(a, watches, 'redo', move.after.design, () => board.press('ControlOrMeta+Shift+z'));
  await historyReverse(a, watches, 'undo', move.before.design, () => board.press('ControlOrMeta+z'));
  await historyReverse(a, watches, 'redo', move.after.design, () => board.press('Control+y'));
  const counts = watches.map((watch) => watch.commands.length);
  await openPanel(a, 'library');
  const search = a.locator('#parts-search');
  await search.fill('');
  await search.pressSequentially('gear');
  assert.equal(await search.inputValue(), 'gear');
  await search.press('ControlOrMeta+z');
  assert.notEqual(await search.inputValue(), 'gear', 'Text input retains its native undo operation');
  assert.equal(await search.evaluate((node) => node === document.activeElement), true);
  await search.fill('');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
    'Text undo never edits the shared scene',
  );
  assert.deepEqual(historyState(watches[0]).design, move.after.design);

  console.log('History keyboard: the existing canvas shortcut opt-out also disables history shortcuts');
  await openPanel(a, 'inspector');
  const preference = a.getByRole('checkbox', { name: 'Canvas keyboard shortcuts' });
  await preference.uncheck();
  await board.press('ControlOrMeta+z');
  await board.press('ControlOrMeta+Shift+z');
  await board.press('Control+y');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
    'Disabled shortcuts send no undo/redo',
  );
  await historyUi(a, watches[0]);
  await preference.check();
  await a.locator('#inspector-history-undo').scrollIntoViewIfNeeded();
  await historyShot(a, 'keyboard-controls');
}
