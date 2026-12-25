import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';
import { installResizeProbe, inspectResize, reportResizeFailure } from './paint-browser-selection-resize-probe.mjs';
import { openSelectionResizeFixture } from './paint-browser-selection-resize-fixture.mjs';

function artwork(page) {
  return page.locator('#image').evaluate((canvas) => canvas.toDataURL());
}

async function selectionState(page) {
  return page.evaluate(() => ({
    image: document.getElementById('image').toDataURL(),
    overlay: document.getElementById('overlay').toDataURL(),
    undo: document.getElementById('undo').disabled,
    redo: document.getElementById('redo').disabled,
  }));
}

async function resize(page, amount, finish = 'commit') {
  const before = await artwork(page);
  const handle = await page.locator('#selectionHandles [data-corner="se"]').boundingBox();
  const stage = await page.locator('#stage').boundingBox();
  assert.ok(handle && stage, 'A visible selection resize handle is available');
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await inspectResize(page, { x, y }, 'before');
  await page.mouse.down();
  await inspectResize(page, { x, y }, 'captured');
  await page.mouse.move(x + (amount * stage.width) / 128, y + (amount * stage.height) / 128, { steps: 8 });
  await page.waitForFunction((original) => document.getElementById('image').toDataURL() !== original, before);
  if (finish === 'cancel') await page.keyboard.press('Escape');
  if (finish === 'origin') await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
}

export async function verifySelectionResize(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await installResizeProbe(page);
    assert.equal(
      await page.locator('#stage').evaluate((stage) => {
        const style = getComputedStyle(stage);
        return style.userSelect ?? style.webkitUserSelect;
      }),
      'none',
    );
    await openSelectionResizeFixture(page);
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
    await page.locator('[data-tool="rectSelect"]').click();
    await page.locator('#selectionMode').selectOption('replace');
    await page.locator('#selectionFeather').fill('3');
    await drag(page, { x: 20, y: 20 }, { x: 44, y: 44 });
    await page.locator('#selectionHandles [data-corner="se"]').waitFor();
    const original = await selectionState(page);
    assert.equal(original.undo, true, 'Selecting pixels does not add edit history');
    assert.deepEqual(await pixel(page, 32, 32), [255, 0, 0, 128], 'Fixture contains the translucent selection');
    await resize(page, 24, 'origin');
    assert.deepEqual(await selectionState(page), original, 'Returning to origin restores pixels, mask and history');
    await resize(page, 24, 'cancel');
    assert.deepEqual(await selectionState(page), original, 'Escape and late pointerup restore all state');
    await resize(page, 24);
    const first = await artwork(page);
    assert.notEqual(first, original.image);
    assert.deepEqual(await pixel(page, 48, 48), [255, 0, 0, 128]);
    await resize(page, 24);
    const second = await artwork(page);
    assert.notEqual(second, first);
    assert.deepEqual(await pixel(page, 60, 60), [255, 0, 0, 128]);
    assert.deepEqual(await pixel(page, 102, 102), [0, 255, 0, 255], 'Unselected artwork stays intact');
    await page.locator('#undo').click();
    assert.equal(await artwork(page), first);
    await page.locator('#undo').click();
    assert.equal(await artwork(page), original.image);
    assert.equal(await page.locator('#undo').isDisabled(), true, 'Exactly two resize edits committed');
    await page.locator('#redo').click();
    assert.equal(await artwork(page), first);
    await page.locator('#redo').click();
    assert.equal(await artwork(page), second);
    assert.deepEqual(errors, []);
    const native = await page.evaluate(() => {
      const { nativeDrags, nativeSelections } = window.__paintResizeTrace;
      return { nativeDrags, nativeSelections };
    });
    assert.deepEqual(native, { nativeDrags: 0, nativeSelections: 0 }, 'Canvas editing owns the drag gesture');
    console.log('Selection resize origin, Escape cancellation, alpha and exact Undo/Redo passed');
  } catch (error) {
    await reportResizeFailure(page, errors, error);
    throw error;
  } finally {
    await page.close();
  }
}
