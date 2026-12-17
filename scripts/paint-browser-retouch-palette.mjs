import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';

const ids = ['smudge', 'spotHealing', 'healing', 'clone', 'smoothing', 'dodge', 'burn'];

// R06a: the Retouch group selects each tool, loads its runtime and stays accessible.
export async function verifyRetouchPalette(browser, url, axe) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const tools = page.locator('.tools[data-paint-react]');
  try {
    await tools.waitFor();
    const order = await tools.locator('[data-tool]').evaluateAll((items) => items.map((item) => item.dataset.tool));
    const start = order.indexOf('smudge');
    assert.deepEqual(order.slice(start, start + ids.length), ids, 'One Retouch group, Clone stamp moved');
    assert.equal(order.filter((id) => id === 'clone').length, 1);
    for (const id of ids) {
      const button = tools.locator(`[data-tool="${id}"]`);
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true', id);
      const box = await button.boundingBox();
      assert.ok(box.height >= 24 && box.width >= 24, `${id} target size`);
    }
    // Burn is the last tool picked: a stroke darkens the white page once the runtime loads.
    const sum = () =>
      page.locator('#image').evaluate((canvas) =>
        canvas
          .getContext('2d')
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.reduce((a, b) => a + b, 0),
      );
    const before = await sum();
    const stage = await page.locator('#stage').boundingBox();
    const y = stage.y + stage.height / 2;
    await expectChange(async () => {
      await page.mouse.move(stage.x + stage.width / 2 - 40, y);
      await page.mouse.down();
      await page.mouse.move(stage.x + stage.width / 2 + 40, y, { steps: 8 });
      await page.mouse.up();
      return (await sum()) < before;
    });
    await page.locator('#undo').click();
    await expectChange(async () => (await sum()) === before);
    await page.addScriptTag({ path: axe });
    const result = await page.evaluate(() => window.axe.run('.tools', { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] }));
    assert.deepEqual(
      result.violations.map((item) => item.id),
      [],
      'Palette passes axe',
    );
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
  const german = await browser.newPage({ locale: 'de-DE', viewport: { width: 390, height: 844 } });
  try {
    await german.goto(url);
    const smudge = german.locator('.tools[data-paint-react] [data-tool="smudge"]');
    await smudge.waitFor();
    assert.match(await smudge.getAttribute('aria-label'), /^Wischfinger/);
    assert.equal(await german.locator('.tools small', { hasText: 'Retusche' }).count(), 1);
  } finally {
    await german.close();
  }
}

async function expectChange(check, timeout = 10000) {
  const end = Date.now() + timeout;
  while (!(await check())) {
    assert.ok(Date.now() < end, 'The retouch stroke took effect');
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}
