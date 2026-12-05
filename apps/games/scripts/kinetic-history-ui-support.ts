import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';

export const historySaved = (page: Page) =>
  page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
export const historyIdle = (page: Page) =>
  page
    .locator('#save-status:is([data-status="saved"], [data-status="conflict"], [data-status="rejected"])')
    .waitFor({ state: 'attached' });

export async function historyReady(page: Page, watch: HistoryWatch) {
  await connected(page);
  await until(() => !!watch.states.at(-1)?.history, 'The server supplies this participant history');
  assert.ok(historyState(watch).editCapabilities?.includes('undo-redo'));
  historyView(watch);
  await historySaved(page);
}

export async function historyUi(page: Page, watch: HistoryWatch) {
  const view = historyView(watch);
  await page.waitForFunction(
    (expected) => {
      const node = document.getElementById('history-status');
      return (
        Number(node?.getAttribute('data-undo-count')) === expected.undoCount &&
        Number(node?.getAttribute('data-redo-count')) === expected.redoCount &&
        (['undo', 'redo'] as const).every((action) =>
          ['', 'inspector-'].every((prefix) => {
            const button = document.getElementById(prefix + 'history-' + action) as HTMLButtonElement | null;
            return button?.disabled === !expected[action];
          }),
        )
      );
    },
    { undoCount: view.undoCount, redoCount: view.redoCount, undo: !!view.undo?.canApply, redo: !!view.redo?.canApply },
  );
  for (const action of ['undo', 'redo'] as const) {
    const reason = page.locator('#history-' + action + '-reason');
    assert.ok((await reason.textContent())?.trim(), 'Each history action has a descriptive reason');
    for (const prefix of ['', 'inspector-'])
      assert.equal(await page.locator('#' + prefix + 'history-' + action).isDisabled(), !view[action]?.canApply);
  }
}
