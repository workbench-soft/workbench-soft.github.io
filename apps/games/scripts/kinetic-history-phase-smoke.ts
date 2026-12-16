import assert from 'node:assert/strict';
import { chooseCuratedMission } from './kinetic-choose-curated-mission.ts';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyPeers, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse, historyShot, historyUi } from './kinetic-history-support.ts';

async function waitForPhase(pages: readonly Page[], phase: 'RUNNING' | 'PAUSED' | 'EDIT') {
  await Promise.all(
    pages.map((page) =>
      page.waitForFunction((expected) => document.getElementById('mode')?.textContent === expected, phase),
    ),
  );
}

export async function historyPhaseSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('History phases: Run and Pause refuse reversal; Reset retains reversible authored history');
  await selectPart(a, ids[0]);
  if (historyState(watches[0]).design.links.length)
    await historyCommit(
      a,
      watches,
      () => a.locator('#disconnect-selected').click(),
      { ...historyState(watches[0]).design, links: [] },
      'disconnect',
    );
  const move = await historyNudge(a, watches, ids[2], 'down');
  const histories = watches.map(historyView);
  const counts = watches.map((watch) => watch.commands.length);
  await a.locator('#play').click();
  await waitForPhase([a, b], 'RUNNING');
  for (const id of ['history-undo', 'history-redo', 'inspector-history-undo', 'inspector-history-redo'])
    assert.equal(await a.locator('#' + id).isDisabled(), true, id);
  await a.locator('#board').press('ControlOrMeta+z');
  await b.locator('#pause').click();
  await waitForPhase([a, b], 'PAUSED');
  assert.match((await a.locator('#history-undo-reason').textContent()) ?? '', /Reset the simulation/);
  await selectGroup(a, ids.slice(0, 2));
  for (const id of ['duplicate', 'delete']) assert.equal(await a.locator('#' + id).isDisabled(), true);
  assert.match((await a.locator('#group-duplicate-note').textContent()) ?? '', /Reset the simulation/);
  await a.locator('#board').press('Delete');
  await a.locator('#board').press('ControlOrMeta+Shift+z');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
    'Run/Pause shortcuts send no history edit',
  );
  await a.locator('#reset').click();
  await waitForPhase([a, b], 'EDIT');
  await historyPeers(watches);
  assert.deepEqual(historyState(watches[0]).design, move.after.design);
  assert.deepEqual(watches.map(historyView), histories, 'Reset preserves author stacks and target identities');
  await historyReverse(a, watches, 'undo', move.before.design);
  await historyReverse(a, watches, 'redo', move.after.design);
}

export async function historyMissionSmoke(a: Page, b: Page, watches: HistoryWatch[]) {
  console.log('History missions: replacing a mission clears both authors undo and redo stacks');
  a.once('dialog', (dialog) => void dialog.accept());
  await chooseCuratedMission(a, -19);
  await until(() => watches.every((watch) => historyState(watch).level === -19), 'Both peers enter the new mission');
  for (const [index, page] of [a, b].entries()) {
    const view = historyView(watches[index]);
    assert.equal(view.undoCount, 0);
    assert.equal(view.redoCount, 0);
    assert.equal(view.undo, undefined);
    assert.equal(view.redo, undefined);
    await historyUi(page, watches[index]);
  }
  await historyShot(a, 'mission-history-cleared');
}
