import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { WALLED3D_MISSIONS } from '../src/shared/walled3d/missions.ts';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { SPATIAL_VIEWS } from '../src/kinetic/spatial/types.ts';
import { openAuthoredMission } from './kinetic-authored-room-fixture.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';

/** The view tools of a 3D mission that something else covers, or that leave the board. */
function coveredTools(page: Page) {
  return page.evaluate(() => {
    const board = document.getElementById('board')!.getBoundingClientRect();
    const goals = document.querySelector('.objective')!.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>('#view-tools :is(button, select, input)')].flatMap((node) => {
      const box = node.getBoundingClientRect();
      if (!box.width) return [];
      const outside = box.left < board.left || box.right > board.right || box.bottom > board.bottom;
      const under =
        box.left < goals.right && box.right > goals.left && box.top < goals.bottom && box.bottom > goals.top;
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      const small = box.width < 43.5 || box.height < 43.5;
      return small || outside || under || !top || !node.contains(top) ? [node.id] : [];
    });
  });
}

/** CH03 on phones: the goals leave the view picker and the depth cut of a 3D mission free. */
export async function mobileSpatialTools(browser: Browser, origin: string) {
  const [, , , , gates] = WALLED3D_MISSIONS;
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [844, 390],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true });
    try {
      const page = await context.newPage();
      await page.goto(origin + '/games/kinetic/?new=1');
      await connected(page);
      await openAuthoredMission(page, authoredId(AUTHORED.indexOf(gates)), gates.level.title);
      const goals = page.locator('#toggle-objective');
      if ((await goals.getAttribute('aria-expanded')) === 'true') await goals.click();
      for (const view of SPATIAL_VIEWS) {
        await page.locator('#spatial-view').selectOption(view);
        await paint(page);
        assert.equal(await page.locator('#spatial-cut').isVisible(), view !== 'perspective');
        if (process.env.KINETIC_SCREENSHOT_DIR)
          await page.screenshot({
            path: `${process.env.KINETIC_SCREENSHOT_DIR}/3d-tools-${width}x${height}-${view}.png`,
          });
        assert.deepEqual(await coveredTools(page), [], `${width}×${height} ${view}: every view tool can be tapped`);
      }
      console.log(`KINETIC_MOBILE_3D_TOOLS ${width}×${height}`);
    } finally {
      await context.close();
    }
  }
}
