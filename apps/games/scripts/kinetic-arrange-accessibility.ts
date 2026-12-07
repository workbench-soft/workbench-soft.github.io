import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import type { ArrangeOperation } from '../src/shared/machine-arrange-command.ts';
import { ALIGN_OPTIONS } from '../src/kinetic/arrange-options.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { arrangeCommit } from './kinetic-arrange-support.ts';
import { nativeTabTo, accessibleTarget } from './kinetic-a11y-focus.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { accessibilityShot, accessibilityObservations, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';

export async function nativeArrangeControls(page: Page, watch: HistoryWatch, label: string) {
  const ids = historyState(watch).design.parts.map((part) => part.id),
    targets: Record<string, unknown> = {};
  await nativeTabTo(page, '#select-all-parts');
  await page.keyboard.press('Enter');
  await nativeTabTo(page, '#arrange-options summary');
  if ((await page.locator('#arrange-options').getAttribute('open')) === null) await page.keyboard.press('Enter');
  const controls = [
    ...ALIGN_OPTIONS.map((option) => option.id),
    'distribute-horizontal',
    'distribute-vertical',
    'rotate-selection-left',
    'rotate-selection-right',
    'arrange-angle',
    'apply-arrange-angle',
  ];
  for (const id of controls) {
    await nativeTabTo(page, '#' + id);
    targets[id] = await accessibleTarget(page, '#' + id, 44);
  }
  const undo = async (design: Blueprint) => {
    await nativeTabTo(page, '#inspector-history-undo');
    await historyReverse(page, [watch], 'undo', design, () => page.keyboard.press('Enter'));
  };
  const actions: { id: string; operation: ArrangeOperation }[] = [
    { id: 'align-left', operation: { t: 'align', axis: 'x', anchor: 'start' } },
    { id: 'distribute-vertical', operation: { t: 'distribute', axis: 'y' } },
    { id: 'rotate-selection-right', operation: { t: 'rotate', angle: Math.PI / 12 } },
  ];
  for (const { id, operation } of actions) {
    await nativeTabTo(page, '#' + id);
    const result = await arrangeCommit(page, [watch], ids, operation, () => page.keyboard.press('Enter'));
    await undo(result.before.design);
  }
  await nativeTabTo(page, '#arrange-angle');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('22.5');
  await nativeTabTo(page, '#apply-arrange-angle');
  const result = await arrangeCommit(page, [watch], ids, { t: 'rotate', angle: Math.PI / 8 }, () =>
    page.keyboard.press('Enter'),
  );
  const session = await page.context().newCDPSession(page);
  try {
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    const tree = nodes.filter((node) => !node.ignored);
    const find = (role: string, name: string) =>
      tree.some((node) => node.role?.value === role && node.name?.value === name);
    for (const name of ['Align parts', 'Evenly spaced centres']) assert.ok(find('group', name), name);
    assert.ok(find('textbox', 'Rotate by (degrees)'));
    for (const name of [
      'Rotate selection',
      'Rotate selection 15 degrees clockwise',
      'Rotate selection 15 degrees counterclockwise',
    ])
      assert.ok(find('button', name), name);
    await saveAccessibilityEvidence(label + '-arrange-computed-tree', tree);
  } finally {
    await session.detach();
  }
  await auditAccessibility(page, label + '-arrange');
  await accessibilityShot(page, label + '-arrange');
  accessibilityObservations.push({
    check: 'native-arrange-keyboard-targets-and-history',
    label,
    count: ids.length,
    targets,
  });
  await undo(result.before.design);
  await nativeTabTo(page, '#arrange-options summary');
  await page.keyboard.press('Enter');
}
