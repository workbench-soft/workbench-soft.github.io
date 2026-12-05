import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { latest, peersAgree, type GroupWatch } from './kinetic-group-observer.ts';
import {
  dragGroup,
  expectGroup,
  groupBox,
  groupPoint,
  openGroup,
  resetGroupView,
  selectGroup,
} from './kinetic-group-support.ts';

export async function groupSelectionSmoke(a: Page, b: Page, watches: GroupWatch[], ids: string[]) {
  console.log('Group selection: Shift toggle, additive/replacing boxes and scoped select-all');
  const [driver, gear, spare] = ids;
  await selectGroup(a, [driver]);
  await resetGroupView(a);
  const positions = latest(watches[0]).design.parts;
  const point = await groupPoint(
    a,
    positions.find((part) => part.id === gear)!,
  );
  const baseline = watches[0].edits.length;
  await a.keyboard.down('Shift');
  await a.mouse.click(point.x, point.y);
  await a.keyboard.up('Shift');
  await expectGroup(a, [driver, gear]);
  await a.keyboard.down('Shift');
  await a.mouse.click(point.x, point.y);
  await a.keyboard.up('Shift');
  await expectGroup(a, [driver]);
  await dragGroup(a, await groupPoint(a, { x: 440, y: 265 }), await groupPoint(a, { x: 495, y: 335 }), true);
  await expectGroup(a, [driver, gear]);
  await selectGroup(a, [spare]);
  await dragGroup(a, await groupPoint(a, { x: 345, y: 245 }), await groupPoint(a, { x: 505, y: 355 }));
  await expectGroup(a, [driver, gear]);
  await a.locator('#board').press('ControlOrMeta+a');
  await expectGroup(a, ids);
  const search = a.locator('#parts-search');
  await search.fill('motor');
  await search.press('ControlOrMeta+a');
  assert.deepEqual(
    await search.evaluate((node) => [
      (node as HTMLInputElement).selectionStart,
      (node as HTMLInputElement).selectionEnd,
    ]),
    [0, 5],
  );
  await expectGroup(a, ids);
  await search.fill('');
  assert.equal(watches[0].edits.length, baseline, 'Selection gestures never send design edits');

  console.log('Group selection: checkbox Space, stable focus and peer snapshots');
  await openGroup(a);
  await a.locator('#clear-selection').click();
  await groupBox(a, driver).focus();
  await a.keyboard.press('Space');
  const checkbox = groupBox(a, gear);
  await checkbox.focus();
  const node = await checkbox.elementHandle();
  assert.ok(node);
  await a.keyboard.press('Space');
  await expectGroup(a, [driver, gear]);
  assert.equal(await node.evaluate((element) => element === document.activeElement && element.isConnected), true);
  await selectPart(b, spare);
  const revision = latest(watches[0]).rev;
  await b.locator('#move-right').click();
  await until(() => latest(watches[0]).rev === revision + 1, 'A peer update reaches the focused checkbox');
  assert.equal(await node.evaluate((element) => element === document.activeElement && element.isConnected), true);
  await expectGroup(a, [driver, gear]);
  await b.locator('#move-left').click();
  await until(() => latest(watches[0]).rev === revision + 2, 'The untouched fixture returns to its original position');
  await peersAgree(watches);
  assert.equal(watches[0].edits.length, baseline, 'Checkbox Space never starts simulation or sends an edit');
  assert.equal(await a.locator('#mode').textContent(), 'EDIT');
  await node.dispose();
}
