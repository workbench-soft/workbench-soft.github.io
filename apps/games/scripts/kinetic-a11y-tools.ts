import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { accessibleTarget, nativeTabTo } from './kinetic-a11y-focus.ts';
import { accessibilityObservations, accessibilityShot } from './kinetic-a11y-evidence.ts';

export async function nativeReflowTools(page: Page, watch: HistoryWatch) {
  const count = watch.commands.length;
  const url = page.url(),
    actor = historyView(watch).actorId,
    design = historyState(watch).design;
  await nativeTabTo(page, '#view-options');
  await accessibleTarget(page, '#view-options', 44);
  const values = await page
    .locator('#view-options option')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLOptionElement).value));
  assert.deepEqual(values, [
    '',
    'fit-selection',
    'select',
    'pan',
    'orbit',
    'zoom-out',
    'zoom-reset',
    'zoom-in',
    'quality-auto',
    'quality-low',
    'quality-medium',
    'quality-high',
    'reset-view',
  ]);
  await page.keyboard.press('p');
  await page.waitForFunction(() => document.getElementById('pan')?.getAttribute('aria-pressed') === 'true');
  // Start a second native typeahead action after Chromium's one-second search session.
  await page.waitForTimeout(1100);
  await page.keyboard.press('s');
  await page.waitForFunction(() => document.getElementById('select')?.getAttribute('aria-pressed') === 'true');
  await page.keyboard.press('End');
  assert.equal(page.url(), url, 'View controls retain the same workshop page');
  assert.equal(historyView(watch).actorId, actor, 'View controls retain the same author');
  assert.deepEqual(historyState(watch).design, design);
  assert.equal(watch.commands.length, count, 'Compact native view choices never change the blueprint');
  accessibilityObservations.push({ check: 'native-reflow-view-menu', values });
  await accessibilityShot(page, 'native-400-view-controls');
}
