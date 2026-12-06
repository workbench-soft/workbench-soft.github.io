import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo, nativeOpenPanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityShot, accessibilityObservations, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { traceReady } from './kinetic-trace-support.ts';

export async function nativeTraceReplay(page: Page, label: string) {
  if ((await page.locator('#toggle-inspector').getAttribute('aria-expanded')) !== 'true')
    await nativeOpenPanel(page, 'inspector');
  await nativeTabTo(page, '#inspection-details > summary', true);
  if ((await page.locator('#inspection-details').getAttribute('open')) === null) await page.keyboard.press('Enter');
  await nativeTabTo(page, '#inspection-enabled');
  const inspectionTarget = await accessibleTarget(page, '.inspection-option:has(#inspection-enabled)', 44);
  if (!(await page.locator('#inspection-enabled').isChecked())) await page.keyboard.press('Space');
  await page.locator('.inspection-readout').waitFor();
  const inspectionTree = await page.locator('#inspection-details').ariaSnapshot();
  for (const name of ['Speed', 'Direction', 'Velocity X', 'Velocity Y', 'Angular velocity', 'Signal'])
    assert.ok(inspectionTree.includes(name), 'Inspection exposes ' + name + ' without its overlay');
  await saveAccessibilityEvidence(label + '-inspection-tree', { tree: inspectionTree });
  await auditAccessibility(page, label + '-inspection');
  await accessibilityShot(page, label + '-inspection');
  await nativeTabTo(page, '#replay-details > summary');
  if ((await page.locator('#replay-details').getAttribute('open')) === null) await page.keyboard.press('Enter');
  await nativeTabTo(page, '#replay-capture');
  await accessibleTarget(page, '#replay-capture', 44);
  await page.keyboard.press('Enter');
  await page.locator('#replay-dialog[open]').waitFor();
  await traceReady(page);
  assert.equal(await page.locator('#replay-title').evaluate((node) => node === document.activeElement), true);
  await nativeTabTo(page, '#replay-close');
  await accessibleTarget(page, '#replay-close', 44);
  await accessibilityShot(page, label + '-replay-dialog');
  await nativeTabTo(page, '#replay-timeline');
  const timeline = await accessibleTarget(page, '#replay-timeline', 44);
  await page.keyboard.press('End');
  assert.equal(await page.locator('#replay-timeline').inputValue(), '1');
  assert.match((await page.locator('#replay-timeline').getAttribute('aria-valuetext')) ?? '', /seconds of/);
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#replay-timeline').inputValue(), '0');
  await accessibilityShot(page, label + '-replay-timeline');
  await nativeTabTo(page, '#replay-speed');
  await accessibleTarget(page, '#replay-speed', 44);
  await page.keyboard.press('End');
  assert.equal(await page.locator('#replay-speed').inputValue(), '2');
  await nativeTabTo(page, '#replay-part');
  await accessibleTarget(page, '#replay-part', 44);
  const replayTree = await page.locator('#replay-dialog').ariaSnapshot();
  assert.match(replayTree, /dialog "Review the run"/);
  assert.match(replayTree, /slider "Replay position"/);
  assert.match(replayTree, /combobox "Inspect preview part"/);
  await saveAccessibilityEvidence(label + '-replay-tree', { tree: replayTree });
  await auditAccessibility(page, label + '-replay');
  await accessibilityShot(page, label + '-replay-readout');
  await page.keyboard.press('Escape');
  await page.locator('#replay-dialog').waitFor({ state: 'detached' });
  assert.equal(await page.locator('#replay-capture').evaluate((node) => node === document.activeElement), true);
  await nativeTabTo(page, '#replay-capture');
  await nativeTabTo(page, '#inspection-enabled', true);
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#inspection-enabled').isChecked(), false);
  accessibilityObservations.push({
    check: 'native-inspection-replay',
    label,
    inspectionTarget,
    timeline,
    restoredFocus: true,
  });
}
