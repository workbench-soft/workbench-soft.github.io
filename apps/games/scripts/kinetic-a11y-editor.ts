import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { nativeTabTo, nativeOpenPanel, nativeClosePanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { nativeAccessibleEditing, nativeSelectLatch } from './kinetic-a11y-editing.ts';
import { accessibilityShot, accessibilityObservations, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { computedEditorTree } from './kinetic-a11y-tree.ts';

export async function accessibleEditor(
  page: Page,
  watch: HistoryWatch,
  ids: { ball: string; latch: string },
  label: string,
) {
  const targets: Record<string, unknown> = {};
  for (const id of ['toggle-library', 'toggle-inspector', 'play', 'pause', 'reset'])
    targets[id] = await accessibleTarget(page, '#' + id, 44);
  await nativeOpenPanel(page, 'inspector');
  await nativeAccessibleEditing(page, watch, ids.ball);
  await nativeSelectLatch(page, ids.latch);
  for (const id of ['copy-selection', 'paste-selection', 'duplicate', 'delete']) {
    await nativeTabTo(page, '#' + id);
    targets[id] = await accessibleTarget(page, '#' + id, 44);
  }
  await computedEditorTree(page, label + '-edit');
  await auditAccessibility(page, label + '-inspector');
  await accessibilityShot(page, label + '-inspector');
  await nativeTabTo(page, '#play');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await computedEditorTree(page, label + '-running', true);
  await nativeTabTo(page, '#pause');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await nativeTabTo(page, '#reset');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await nativeClosePanel(page, 'inspector');
  await nativeOpenPanel(page, 'library');
  await nativeTabTo(page, '#parts-search');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Ball');
  assert.equal(await page.locator('#parts-search').inputValue(), 'Ball');
  await nativeTabTo(page, '[data-kind="ball"]');
  targets.ball = await accessibleTarget(page, '[data-kind="ball"]', 44);
  const library = await page.locator('#library-panel').ariaSnapshot();
  assert.match(library, /searchbox "Find parts"/);
  assert.match(library, /button "Brass ball,/);
  await saveAccessibilityEvidence(label + '-library-tree', { tree: library });
  await auditAccessibility(page, label + '-library');
  await accessibilityShot(page, label + '-library');
  await nativeClosePanel(page, 'library');
  accessibilityObservations.push({ check: 'native-editor-keyboard-and-targets', label, targets });
}
