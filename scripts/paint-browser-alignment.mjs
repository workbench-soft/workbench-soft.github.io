import assert from 'node:assert/strict';

export async function verifyAlignment(page) {
  const stage = page.locator('#stage');
  const rulers = page.locator('.paint-ruler');
  assert.equal(await rulers.count(), 2);
  assert.equal(await rulers.first().isVisible(), true);
  await page.locator('#guidePosition').fill('100');
  const addGuide = page.locator('#addGuide');
  try {
    await addGuide.click();
  } catch (error) {
    const layout = await addGuide.evaluate((button) => {
      const panel = button.closest('.options');
      return {
        button: button.getBoundingClientRect().toJSON(),
        panel: panel.getBoundingClientRect().toJSON(),
        scrollTop: panel.scrollTop,
        scrollHeight: panel.scrollHeight,
        viewport: [innerWidth, innerHeight],
      };
    });
    throw new Error('Add guide layout: ' + JSON.stringify(layout), { cause: error });
  }
  const vertical = page.locator('.manual-guide.alignment-x');
  assert.equal(await vertical.count(), 1);
  const position = async () =>
    vertical.evaluate((node) => Number.parseFloat(node.style.left) / (node.parentElement.clientWidth / 960));
  assert.ok(Math.abs((await position()) - 100) < 1, 'guide uses document pixels');
  await page.locator('#guidesEnabled').uncheck();
  await vertical.waitFor({ state: 'hidden' });
  await page.locator('#guidesEnabled').check();
  await vertical.waitFor({ state: 'visible' });
  const previousZoom = await page.locator('#zoom').textContent();
  await page.locator('#plus').click();
  await page.waitForFunction((previous) => document.getElementById('zoom').textContent !== previous, previousZoom);
  assert.ok(Math.abs((await position()) - 100) < 1, 'guide follows zoom');
  await page.locator('#fit').click();
  const box = await stage.boundingBox();
  const top = await page.locator('.paint-ruler-horizontal').boundingBox();
  const x = box.x + box.width / 2;
  await page.mouse.move(x, top.y + 10);
  await page.mouse.down();
  await page.mouse.move(x, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  assert.equal(await page.locator('.manual-guide.alignment-y').count(), 1, 'ruler drag creates guide');
  await page.locator('#clearGuides').click();
  assert.equal(await page.locator('.manual-guide').count(), 0);
  await page.locator('#rulersEnabled').uncheck();
  await rulers.first().waitFor({ state: 'hidden' });
  await page.locator('#rulersEnabled').check();
  await rulers.first().waitFor({ state: 'visible' });
}
