import assert from 'node:assert/strict';

const dragTools = ['pencil', 'eraser', 'smudge', 'smoothing', 'burn', 'inpaint'].concat([
  'rectSelect',
  'ellipseSelect',
  'lasso',
  'ellipse',
  'line',
  'arrow',
]);
const digest = (page) =>
  page.locator('#image').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let hash = 0;
    for (let i = 0; i < data.length; i++) hash = (hash * 31 + data[i]) | 0;
    return hash;
  });

async function changed(page, before, message) {
  for (let i = 0; i < 100; i++) {
    const now = await digest(page);
    if (now !== before) return now;
    await page.waitForTimeout(50);
  }
  assert.fail(message);
}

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
  const position = async () => (await status.innerText()).match(/\d+/g).slice(0, 2).map(Number);
  const press = (...keys) => keys.reduce((last, key) => last.then(() => page.keyboard.press(key)), Promise.resolve());
  try {
    await page.goto(url);
    await page.locator('.tools[data-paint-react]').waitFor();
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
      await press('Control+z');
      assert.equal(await changed(page, keys, 'One undo step'), blank, `${tool} is one undo step`);
      await mouseStroke(page, path);
      assert.equal(await changed(page, blank, 'The mouse draws'), keys, `${tool} matches the mouse`);
      assert.ok(await page.locator('#keyTarget').isHidden(), 'The mouse hides the target');
      await press('Control+z');
      await changed(page, keys, 'Undo');
      await press('Enter', 'Enter', 'ArrowRight', 'Escape');
      assert.match(await status.innerText(), /^Drag cancelled/);
      assert.equal(await digest(page), blank, 'Escape drops the drag');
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
