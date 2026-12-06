import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { clearWorkshop, place, until } from './kinetic-smoke-helpers.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import { historyPeers, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historySaved, historyUi, movedDesign } from './kinetic-history-support.ts';

export async function historyFixture(a: Page, b: Page, watches: HistoryWatch[]) {
  assert.notEqual(historyView(watches[0]).actorId, historyView(watches[1]).actorId, 'Two independent authors');
  for (const [index, page] of [a, b].entries()) {
    assert.equal(historyView(watches[index]).undoCount, 0);
    assert.equal(historyView(watches[index]).redoCount, 0);
    await openPanel(page, 'inspector');
    await historyUi(page, watches[index]);
  }
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-1');
  await clearWorkshop(a);
  await historySaved(a);
  const driver = await place(a, 'gearDrive', 'Motor gear', 400, 300);
  await historySaved(a);
  const gear = await place(a, 'gearSmall', 'Small gear', 456, 300);
  await historySaved(a);
  const ball = await place(a, 'ball', 'Brass ball', 700, 450);
  await historySaved(a);
  await selectPart(a, driver);
  await a.locator('#connect-selected').click();
  await selectPart(a, gear);
  await a.locator('#connect-selected').click();
  await until(() => historyState(watches[1]).design.links.length === 1, 'Linked history fixture reaches the peer');
  await historySaved(a);
  await historyPeers(watches);
  assert.equal(historyView(watches[1]).undoCount, 0, 'An author never inherits another participant history');
  assert.equal(historyView(watches[1]).redoCount, 0);
  await a.locator('#grid-snap').selectOption('0');
  await a.locator('#mechanical-snap').uncheck();
  return [driver, gear, ball];
}

export async function historyNudge(
  page: Page,
  watches: HistoryWatch[],
  id: string,
  direction: 'left' | 'right' | 'up' | 'down',
) {
  await selectPart(page, id);
  const dx = direction === 'left' ? -10 : direction === 'right' ? 10 : 0;
  const dy = direction === 'up' ? -10 : direction === 'down' ? 10 : 0;
  return historyCommit(
    page,
    watches,
    () => page.locator('#move-' + direction).click(),
    movedDesign(historyState(watches[0]).design, [id], dx, dy),
    'edit',
  );
}
