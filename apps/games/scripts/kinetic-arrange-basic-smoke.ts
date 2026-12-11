import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { ALIGN_OPTIONS } from '../src/kinetic/arrange-options.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { arrangeCommit, arrangeShot, openArrange } from './kinetic-arrange-support.ts';
import arrangeDe from '../src/kinetic/i18n/text/arrange-panel/de.ts';

export async function arrangeBasicSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  await selectGroup(page, ids);
  await openArrange(page);
  console.log('Arrange: six rotated-shape edge/centre alignments and two evenly spaced centre distributions');
  const operations = [
    ...ALIGN_OPTIONS,
    { id: 'distribute-horizontal', operation: { t: 'distribute', axis: 'x' } as const },
    { id: 'distribute-vertical', operation: { t: 'distribute', axis: 'y' } as const },
  ];
  for (const { id, operation } of operations) {
    const result = await arrangeCommit(page, watches, ids, operation, () => page.locator('#' + id).click());
    const count = watches[0].commands.length;
    await page.locator('#' + id).click();
    await paint(page);
    assert.equal(watches[0].commands.length, count, 'Repeating an exact arrangement sends no empty history entry');
    await historyReverse(page, watches, 'undo', result.before.design);
  }
  console.log('Arrange: public rotation buttons, forward/reverse keyboard and locale decimal entry');
  for (const [action, angle] of [
    [() => page.locator('#rotate-selection-right').click(), Math.PI / 12],
    [() => page.locator('#rotate-selection-left').click(), -Math.PI / 12],
    [() => page.locator('#board').press('r'), Math.PI / 12],
    [() => page.locator('#board').press('Shift+r'), -Math.PI / 12],
  ] as const) {
    const result = await arrangeCommit(page, watches, ids, { t: 'rotate', angle }, action);
    await historyReverse(page, watches, 'undo', result.before.design);
  }
  await page.locator('#arrange-angle').fill('22,5');
  const numeric = await arrangeCommit(page, watches, ids, { t: 'rotate', angle: Math.PI / 8 }, () =>
    page.locator('#arrange-angle').press('Enter'),
  );
  await historyReverse(page, watches, 'undo', numeric.before.design);
  await historyReverse(page, watches, 'redo', numeric.after.design);
  await historyReverse(page, watches, 'undo', numeric.before.design);
  for (const [input, message] of [
    // The room smoke runs in de-DE, so the status uses the German catalogue.
    ['NaN', arrangeDe.badAngle],
    ['1000', arrangeDe.limited.replace('{deg}', '360').trim()],
  ]) {
    const count = watches[0].commands.length;
    await page.locator('#arrange-angle').fill(input);
    await page.locator('#apply-arrange-angle').click();
    await page.locator('#arrange-status').filter({ hasText: message }).waitFor();
    assert.equal(watches[0].commands.length, count, 'Invalid input and a clamped full turn cannot change the design');
  }
  await arrangeShot(page, 'numeric-locale-clamp');
}
