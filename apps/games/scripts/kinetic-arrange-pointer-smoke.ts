import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderedBoard } from './kinetic-camera-support.ts';
import { dragGroup, selectGroup } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { arrangeCommit, arrangeShot } from './kinetic-arrange-support.ts';
import { previewRotation, rotationPoints } from './kinetic-arrange-pointer-support.ts';

export async function arrangePointerSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  await selectGroup(page, ids);
  for (const orbit of [false, true]) {
    const parts = historyState(watches[0]).design.parts.filter((part) => ids.includes(part.id));
    const points = await rotationPoints(page, parts, orbit);
    console.log('Arrange: native rotation handle in ' + (orbit ? '3D orbit' : '2D'));
    const result = await arrangeCommit(page, watches, ids, { t: 'rotate', angle: Math.PI / 2 }, () =>
      dragGroup(page, points.start, points.end, true),
    );
    await arrangeShot(page, orbit ? 'handle-3d' : 'handle-2d');
    await historyReverse(page, watches, 'undo', result.before.design);
    const cancel = await rotationPoints(page, parts, orbit),
      before = await renderedBoard(page);
    const counts = watches.map((watch) => watch.commands.length);
    await previewRotation(page, cancel);
    assert.notEqual(await renderedBoard(page), before, 'The real canvas previews rigid rotation');
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.equal(await renderedBoard(page), before, 'Escape restores every previewed member');
    assert.deepEqual(
      watches.map((watch) => watch.commands.length),
      counts,
      'Cancelled rotation sends no edit',
    );
  }
  await page.locator('#orbit').click();
}
