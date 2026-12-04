import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { accessibleTarget, nativeTabTo } from './kinetic-a11y-focus.ts';
import { accessibilityObservations, accessibilityShot } from './kinetic-a11y-evidence.ts';
import { nativeWindowKeys } from './kinetic-a11y-window.ts';

export async function nativeReflowTools(page: Page, watch: HistoryWatch) {
  const count = watch.commands.length;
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
    'reset-view',
  ]);
  await page.keyboard.press('p');
  await page.waitForFunction(() => document.getElementById('pan')?.getAttribute('aria-pressed') === 'true');
  // Navigate the real popup from its final option; no incremental typeahead timer is involved.
  nativeWindowKeys(['alt+Down', 'End', ...Array<string>(6).fill('Up'), 'Return']);
  await page.waitForFunction(() => document.getElementById('select')?.getAttribute('aria-pressed') === 'true');
  await page.keyboard.press('End');
  assert.equal(watch.commands.length, count, 'Compact native view choices never change the blueprint');
  accessibilityObservations.push({ check: 'native-reflow-view-menu', values });
  await accessibilityShot(page, 'native-400-view-controls');
}
