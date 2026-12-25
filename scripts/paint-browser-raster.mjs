import assert from 'node:assert/strict';
import { verifyBlendModes } from './paint-browser-blends.mjs';
import { verifyNativeSelection } from './paint-browser-native-selection.mjs';
import { verifySelectionResize } from './paint-browser-selection-resize.mjs';

export async function verifyRasterCompositing(page, browser, url) {
  const result = await page.evaluate(async () => {
    const { createStrokeCompositor } = await import('/paint/modules/stroke-compositor.js');
    const make = () => document.createElement('canvas');
    const canvas = () => Object.assign(make(), { width: 4, height: 4 });
    const base = canvas();
    const layer = canvas();
    const mask = canvas();
    const target = canvas();
    const ctx = target.getContext('2d');
    base.getContext('2d').fillRect(0, 0, 4, 4);
    layer.getContext('2d').fillRect(0, 0, 4, 4);
    const mc = mask.getContext('2d');
    mc.fillStyle = 'rgba(0,0,0,0.5)';
    mc.fillRect(1, 1, 2, 2);
    const composite = createStrokeCompositor(make, layer, mask);
    const read = () => [...ctx.getImageData(0, 0, 4, 4).data];
    composite(ctx, base, true, 1, true);
    const full = read();
    const region = { x: 1, y: 1, w: 2, h: 2 };
    composite(ctx, base, true, 1, true, region);
    composite(ctx, base, true, 1, true, region);
    return { full, repeated: read(), maskAlpha: mc.getImageData(1, 1, 1, 1).data[3] };
  });
  assert.deepEqual(result.repeated, result.full, 'repeated dirty previews preserve feathered selection pixels');
  assert.equal(result.full[(1 * 4 + 1) * 4 + 3], 255 - result.maskAlpha);
  assert.equal(result.full[3], 255);
  console.log('Full and dirty-region soft-mask compositing match');
  await verifyBlendModes(page);
  await verifySelectionResize(browser, url);
  await verifyNativeSelection(browser, url);
}

export async function verifyTextModifiers(page) {
  await page.locator('#stage').focus();
  await page.keyboard.press('b');
  await page.locator('#size').focus();
  await page.keyboard.down('Alt');
  await page.keyboard.press('Shift');
  assert.equal(await page.locator('[data-tool="brush"]').getAttribute('aria-pressed'), 'true');
  await page.keyboard.up('Alt');
  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  assert.equal(await page.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
  await page.keyboard.up('Alt');
  assert.equal(await page.locator('[data-tool="brush"]').getAttribute('aria-pressed'), 'true');
}
