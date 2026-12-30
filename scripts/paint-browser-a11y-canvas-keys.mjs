import assert from 'node:assert/strict';
import { changed, digest } from './paint-browser-canvas-digest.mjs';
import { readsPartPixels } from './paint-browser-engine-steps.mjs';

const dragTools = ['pencil', 'eraser', 'smudge', 'smoothing', 'burn', 'inpaint'].concat([
  'rectSelect',
  'ellipseSelect',
  'lasso',
  'ellipse',
  'line',
  'arrow',
]);

// The same path as the keys: two steps right and one down, from the middle of the view.
async function mouseStroke(page, target) {
  const box = await page.locator('#stage').boundingBox();
  const { width, height } = await page.locator('#image').evaluate(({ width, height }) => ({ width, height }));
  const at = ([x, y]) => [box.x + ((x + 0.01) / width) * box.width, box.y + ((y + 0.01) / height) * box.height];
  await page.mouse.move(...at(target[0]));
  await page.mouse.down();
  for (const point of target.slice(1)) await page.mouse.move(...at(point));
  await page.mouse.up();
}

// A07: the arrows aim, Enter clicks or drags and Escape cancels, with the pixels of a mouse.
export async function verifyCanvasKeys(browser, url) {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1280, height: 900 } });
  const status = page.locator('#keyTargetStatus');
  const result = page.locator('#keyTargetResult');
  const position = async () => (await status.innerText()).match(/\d+/g).slice(0, 2).map(Number);
  const press = (...keys) => keys.reduce((last, key) => last.then(() => page.keyboard.press(key)), Promise.resolve());
  try {
    await page.goto(url);
    await page.locator('.tools[data-paint-react]').waitFor();
    assert.equal(await result.getAttribute('aria-live'), 'assertive');
    for (const tool of ['brush', 'rect']) {
      await page.locator(`[data-tool="${tool}"]`).focus();
      await press('Enter');
      const blank = await digest(page);
      await page.locator('#stage').focus();
      await press('Enter');
      assert.equal(await digest(page), blank, 'The first Enter only shows the target');
      assert.ok(await page.locator('#keyTarget').isVisible());
      const path = [await position()];
      await press('Enter');
      assert.match(await status.innerText(), /^Drag started/);
      for (const key of ['ArrowRight', 'Shift+ArrowRight', 'ArrowDown']) {
        await press(key);
        path.push(await position());
      }
      assert.equal(path[2][0] - path[1][0], 1, 'Shift moves the target by one pixel');
      await press('Enter');
      const keys = await changed(page, blank, `${tool} draws from the keyboard`);
      assert.equal(await result.innerText(), 'Drag finished.');
      await press('Control+z');
      assert.equal(await changed(page, keys, 'One undo step'), blank, `${tool} is one undo step`);
      await mouseStroke(page, path);
      const drawn = await changed(page, blank, 'The mouse draws');
      if (readsPartPixels(tool + ' by key and mouse')) assert.equal(drawn, keys, `${tool} matches the mouse`);
      assert.ok(await page.locator('#keyTarget').isHidden(), 'The mouse hides the target');
      await press('Control+z');
      await changed(page, drawn, 'Undo');
      await press('Enter', 'Enter', 'ArrowRight', 'Escape');
      assert.match(await status.innerText(), /^Drag cancelled/);
      assert.equal(await result.innerText(), 'Drag cancelled.');
      assert.equal(await digest(page), blank, 'Escape drops the drag');
      await press('Enter', 'ArrowRight', 'Tab');
      assert.ok(await page.locator('#keyTarget').isHidden(), 'Tab hides the target');
      assert.equal(await status.innerText(), 'Drag cancelled.', 'Leaving the canvas announces cancellation');
      assert.equal(await digest(page), blank, 'Tab drops the drag');
      assert.ok(await page.locator('#undo').isDisabled(), 'Cancelled strokes leave history empty');
    }
    for (const tool of dragTools) {
      await page.locator(`[data-tool="${tool}"]`).click();
      await page.locator('#stage').focus();
      await press('Enter');
      // A retouch tool ignores a press until its code has loaded, as it does for the mouse.
      for (let i = 0; i < 50 && !(await status.innerText()).startsWith('Drag started'); i++) {
        await press('Enter');
        await page.waitForTimeout(100);
      }
      assert.match(await status.innerText(), /^Drag started/, `${tool} starts from the keyboard`);
      await press('ArrowRight', 'Escape');
      assert.match(await status.innerText(), /^Drag cancelled/, `${tool} cancels`);
    }
    await page.locator('[data-tool="fill"]').click();
    const blank = await digest(page);
    await page.locator('#stage').focus();
    await press('Enter', 'Enter');
    await changed(page, blank, 'Fill clicks once');
    assert.doesNotMatch(await status.innerText(), /^Drag/);
  } finally {
    await page.close();
  }
}
