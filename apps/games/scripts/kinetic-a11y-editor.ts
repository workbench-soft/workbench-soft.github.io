import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { nativeTabTo, nativeOpenPanel, nativeClosePanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { nativeAccessibleEditing, nativeSelectLatch } from './kinetic-a11y-editing.ts';
import { accessibilityShot, accessibilityObservations } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { computedEditorTree } from './kinetic-a11y-tree.ts';
import { nativeLibraryChecks } from './kinetic-a11y-library.ts';
import { nativePortAuthoring } from './kinetic-port-native.ts';
import { nativePlacementPreview } from './kinetic-placement-preview-a11y.ts';
import { nativeArrangeControls } from './kinetic-arrange-accessibility.ts';
import { nativeTraceReplay } from './kinetic-trace-a11y.ts';
import { nativeRunControls } from './kinetic-a11y-run-controls.ts';
import { readablePhaseLabel } from './kinetic-a11y-phase-label.ts';

export async function accessibleEditor(
  page: Page,
  watch: HistoryWatch,
  ids: { ball: string; latch: string; source: string },
  label: string,
) {
  const targets: Record<string, unknown> = {};
  // Compact layouts have one Run button, which turns into Pause while the machine runs.
  const transport = (await page.locator('#pause').count()) ? ['play', 'pause', 'reset'] : ['play', 'reset'];
  for (const id of ['toggle-library', 'toggle-inspector', ...transport])
    targets[id] = await accessibleTarget(page, '#' + id, 44);
  await nativeOpenPanel(page, 'inspector');
  await nativeAccessibleEditing(page, watch, ids.ball);
  await nativeArrangeControls(page, watch, label);
  await nativePlacementPreview(page, watch, label);
  await nativeSelectLatch(page, ids.latch);
  await nativePortAuthoring(page, watch, ids, label);
  for (const id of ['copy-selection', 'paste-selection', 'duplicate', 'delete']) {
    await nativeTabTo(page, '#' + id);
    targets[id] = await accessibleTarget(page, '#' + id, 44);
  }
  await computedEditorTree(page, label + '-edit');
  await auditAccessibility(page, label + '-inspector');
  await accessibilityShot(page, label + '-inspector');
  await nativeRunControls(page, label);
  await nativeTraceReplay(page, label);
  await nativeTabTo(page, '#play');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await readablePhaseLabel(page, label + '-running');
  await accessibilityShot(page, label + '-run-running');
  await computedEditorTree(page, label + '-running', true);
  await nativeTabTo(page, '#pause');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await nativeTabTo(page, '#reset');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await nativeClosePanel(page, 'inspector');
  await nativeOpenPanel(page, 'library');
  await nativeLibraryChecks(page, label, targets);
  await nativeClosePanel(page, 'library');
  accessibilityObservations.push({ check: 'native-editor-keyboard-and-targets', label, targets });
}
