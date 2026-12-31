import assert from 'node:assert/strict';
import { verifyPhoneAccess } from './paint-android-access.mjs';
import { press, snapshot } from './paint-android-strokes.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { openEditor } from './paint-safari-tab.mjs';

/** A finger draws, 2 fingers zoom, and each view of the editor fits a phone. */
export async function verifySafariTouch(browser, url) {
  const { page, errors, tab } = await openEditor(browser, url);
  await press(tab, '[data-tool="brush"]');
  await page.evaluate(() => {
    const trace = (window.paintTouchTrace = []);
    for (const type of [
      'pointerdown',
      'gotpointercapture',
      'pointerup',
      'pointercancel',
      'lostpointercapture',
      'touchstart',
      'touchend',
      'touchcancel',
      'click',
    ]) {
      document.addEventListener(
        type,
        (event) => {
          if (trace.length >= 32) return;
          trace.push({
            type,
            trusted: event.isTrusted,
            target: event.target?.id || event.target?.nodeName,
            pointer: event.pointerType,
            id: event.pointerId,
            touches: event.touches?.length,
          });
        },
        true,
      );
    }
  });
  const start = await snapshot(tab);
  assert.equal(start.undo, false, 'The fresh document has no history');
  await drag(page, { x: 200, y: 200 }, { x: 700, y: 200 });
  try {
    await page.waitForFunction(
      () => {
        const trace = window.paintTouchTrace;
        const down = trace.find((e) => e.type === 'pointerdown' && e.trusted && e.pointer === 'touch');
        return (
          down && trace.some((e) => e.type === 'pointerup' && e.trusted && e.pointer === 'touch' && e.id === down.id)
        );
      },
      undefined,
      { timeout: 5000 },
    );
  } catch (error) {
    console.log('Incomplete iPhone stroke:', await page.evaluate(() => window.paintTouchTrace));
    throw error;
  }
  const stroke = await snapshot(tab);
  const events = await page.evaluate(() => window.paintTouchTrace);
  console.log('iPhone stroke events and history:', JSON.stringify({ events, undo: stroke.undo, redo: stroke.redo }));
  assert.notEqual(stroke.pixels, start.pixels, 'A finger draws');
  assert.deepEqual(
    events.filter(({ type }) => type === 'pointerdown').map(({ pointer }) => pointer),
    ['touch'],
  );
  await tab.until(() => document.querySelector('#undo:enabled'), 'finger stroke entered history');
  // Start a new contact so the click guard can distinguish this tap from the canvas release.
  const undo = page.locator('#undo');
  await undo.evaluate((node) => node.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  const button = await undo.boundingBox();
  await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  const tap = await page.evaluate(() => window.paintTouchTrace);
  console.log('iPhone Undo events:', JSON.stringify(tap.slice(events.length)));
  assert.ok(
    tap.slice(events.length).some((e) => e.type === 'pointerdown' && e.trusted && e.pointer === 'touch'),
    'Undo starts a new finger contact',
  );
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
