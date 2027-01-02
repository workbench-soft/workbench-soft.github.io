import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { toScreen } from '../src/kinetic/spatial/overlay-2d.ts';
import { FLOOR_Y } from '../src/kinetic/spatial/session.ts';
import { aimCamera, makeCamera } from '../src/kinetic/spatial/views.ts';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { WALLED3D_LATE_MISSIONS } from '../src/shared/walled3d/missions.ts';
import { openAuthoredMission } from './kinetic-authored-room-fixture.ts';
import { boardCentre, dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { closePanels, openPanel, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';

async function zoomOut(page: Page) {
  const { x, y } = await boardCentre(page);
  const fingers = (offset: number) => [
    { id: 0, x: x - offset, y },
    { id: 1, x: x + offset, y },
  ];
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', fingers(100));
    await dispatchTouch(session, 'touchMove', fingers(50));
    await dispatchTouch(session, 'touchEnd');
  });
}

export async function drawnChuteTouch(browser: Browser, origin: string) {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await phone.newPage();
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    const [puzzle] = WALLED3D_LATE_MISSIONS;
    await openAuthoredMission(page, authoredId(AUTHORED.indexOf(puzzle)), puzzle.level.title);
    await page.locator('#spatial-view').selectOption('top');
    const goals = page.locator('#toggle-objective');
    if ((await goals.getAttribute('aria-expanded')) === 'true') await goals.tap();
    await zoomOut(page);
    await openPanel(page, 'library');
    await page.locator('[data-kind="drawnChute"]').tap();
    await closePanels(page);
    const height = page.getByRole('spinbutton', { name: 'Height', exact: true });
    const finish = page.locator('#quick-place');
    assert.equal(await finish.getAttribute('aria-label'), 'Finish the chute');
    await visibleControl(page, height);
    await visibleControl(page, finish);
    assert.equal(await finish.isDisabled(), true);

    const options = page.locator('#part-picker option');
    const before = await options.count();
    const board = page.locator('#board');
    const box = await board.boundingBox();
    assert.ok(box);
    const camera = makeCamera('top');
    aimCamera(camera, {
      view: 'top',
      width: box.width,
      height: box.height,
      scale: 0.4,
      target: [480, 500, 0],
      yaw: 0,
      pitch: 0,
    });
    for (const [x, y, z] of [
      [100, 200, 0],
      [480, 272, 0],
      [480, 356, -260],
    ] as const) {
      await height.tap();
      await height.fill(String(FLOOR_Y - y));
      const at = toScreen(camera, [x, y, z], box.width, box.height);
      await page.touchscreen.tap(box.x + at.x, box.y + at.y);
      await paint(page);
    }
    assert.equal(await options.count(), before);
    await finish.tap();
    await page.waitForFunction(
      (count) => document.querySelectorAll('#part-picker option').length === count,
      before + 1,
    );
    await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
    await page.locator('#spatial-view').selectOption('perspective');
    await page.locator('#play').tap();
    await page.locator('#victory').waitFor({ state: 'visible', timeout: 30000 });
    console.log('Kinetic Spatial Workshop: touch height, drawing, save and mission victory passed.');
  } finally {
    await phone.close();
  }
}
