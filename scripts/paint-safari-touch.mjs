import assert from 'node:assert/strict';
import { verifyPhoneAccess } from './paint-android-access.mjs';
import { press, snapshot } from './paint-android-strokes.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { openEditor } from './paint-safari-tab.mjs';

function traceTouch() {
  window.paintTouchTrace = [];
  const types = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'gotpointercapture', 'lostpointercapture'];
  for (const type of types) {
    addEventListener(
      type,
      (event) => {
        const { pointerId, pointerType, target, clientX, clientY, buttons } = event;
        const stage = document.querySelector('#stage');
        if (window.paintTouchTrace.length < 32) {
          window.paintTouchTrace.push({
            type,
            pointerId,
            pointerType,
            target: target.id || target.localName,
            clientX,
            clientY,
            buttons,
            stageCapture: stage.hasPointerCapture(pointerId),
            onStage: stage.contains(target),
          });
        }
      },
      true,
    );
  }
}

/** A finger draws, 2 fingers zoom, and each view of the editor fits a phone. */
export async function verifySafariTouch(browser, url) {
  const { page, errors, tab } = await openEditor(browser, url);
  await press(tab, '[data-tool="brush"]');
  await page.evaluate(traceTouch);
  const start = await snapshot(tab);
  assert.equal(start.undo, false, 'The fresh document has no history');
  try {
    await drag(page, { x: 200, y: 200 }, { x: 700, y: 200 });
    await tab.until(() => document.querySelector('#undo:enabled'), 'finger stroke entered history');
    assert.notEqual((await snapshot(tab)).pixels, start.pixels, 'A finger draws');
    const trace = await page.evaluate(() => window.paintTouchTrace);
    assert.deepEqual(trace.filter((event) => event.type === 'pointerdown').map((event) => event.pointerType), ['touch']);
  } catch (error) {
    const trace = await page.evaluate(() => window.paintTouchTrace).catch(() => null);
    const state = await snapshot(tab).catch(() => null);
    console.error('iPhone stroke:', JSON.stringify({ start, state, trace }));
    throw error;
  }
  await page.locator('#undo').click();
  await tab.until(() => document.querySelector('#redo:enabled'), 'Undo entered the redo stack');
  assert.deepEqual(await snapshot(tab), { ...start, redo: true }, 'Undo restores each pixel');
  const { x, y, width, height } = await page.locator('#stage').boundingBox();
  const at = (left, top) => [x + left * width, y + top * height];
  await page.pinch([at(0.42, 0.45), at(0.58, 0.55)], [at(0.15, 0.2), at(0.85, 0.8)]);
  await tab.wait(300);
  assert.ok((await page.locator('#stage').boundingBox()).width > width * 1.5, 'Two fingers zoom in');
  assert.deepEqual(await snapshot(tab), { ...start, redo: true }, 'A pinch leaves the picture and history alone');
  await press(tab, '#fit');
  const views = await verifyPhoneAccess(tab);
  await page.close();
  assert.deepEqual(errors, []);
  console.log(`Touch: finger, pinch and Undo. Accessibility rules, 44 px targets and width pass in ${views}`);
}
