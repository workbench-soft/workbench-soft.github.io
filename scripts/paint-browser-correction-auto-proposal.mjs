import assert from 'node:assert/strict';
import { autoProbe, observeAutoWorker } from './paint-browser-correction-auto-probe.mjs';

export async function verifyAutoProposal(page, dialog, exposure) {
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  assert.equal(await dialog.getByRole('slider', { name: 'Before/after split' }).inputValue(), '50');
  assert.ok(Number(await exposure.inputValue()) > 0);
  await observeAutoWorker(page);
  assert.equal(await dialog.getByRole('checkbox', { name: 'Enable correction', exact: true }).count(), 0);
  const strength = dialog.getByRole('spinbutton', { name: 'Strength — Value', exact: true });
  await strength.fill('0');
  await strength.blur();
  await dialog.getByRole('button', { name: 'Before', exact: true }).click();
  const selector = 'canvas[aria-label="Layer preview: Before / After"]';
  await page.waitForFunction((s) => document.querySelector(s)?.getAttribute('aria-busy') === 'false', selector);
  const original = await page
    .locator(selector)
    .evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(100, 20, 1, 1).data));
  await dialog.getByRole('button', { name: 'Professional auto color correction', exact: true }).click();
  await dialog.getByRole('button', { name: 'Professional auto color correction', exact: true }).waitFor();
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  assert.ok(Number(await exposure.inputValue()) > 0);
  assert.equal(await strength.inputValue(), '100');
  assert.equal(await dialog.getByRole('button', { name: 'After', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(
    ({ selector, original }) => {
      const canvas = document.querySelector(selector);
      if (!canvas || canvas.getAttribute('aria-busy') !== 'false') return false;
      return Array.from(canvas.getContext('2d').getImageData(100, 20, 1, 1).data).some(
        (value, index) => value !== original[index],
      );
    },
    { selector, original },
  );
  assert.deepEqual(await autoProbe(page), { created: 1, terminated: 1, replies: 1 });
}

export async function verifyBacklitAuto(page, dialog, open) {
  const fixture = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    for (let x = 0; x < 400; x++) {
      const shade = x < 320 ? 35 + (x % 48) : x === 399 ? 254 : 225 + (x % 24);
      ctx.fillStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')';
      ctx.fillRect(x, 0, 1, 64);
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width: 400,
      height: 64,
      active: 0,
      layers: [
        { name: 'Backlit', visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() },
      ],
    };
  });
  const read = (selector) =>
    page.locator(selector).evaluate((canvas) => {
      const ctx = canvas.getContext('2d');
      return [100, 399].map((x) => Array.from(ctx.getImageData(x, 20, 1, 1).data));
    });
  await open(fixture);
  await page.waitForFunction(() => document.querySelector('#image')?.width === 400);
  const before = await read('#image');
  await page.locator('#colorCorrection').click();
  await dialog.getByRole('button', { name: 'After', exact: true }).click();
  await dialog.getByRole('button', { name: 'Professional auto color correction', exact: true }).waitFor();
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  assert.equal(await dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true }).inputValue(), '0');
  const shadows = dialog.getByRole('spinbutton', { name: 'Shadows — Value', exact: true });
  assert.ok(Number(await shadows.inputValue()) > 0);
  const selector = 'canvas[aria-label="Layer preview: Before / After"]';
  await page.waitForFunction(
    ({ selector, before }) => {
      const canvas = document.querySelector(selector);
      return (
        canvas?.getAttribute('aria-busy') === 'false' &&
        canvas.getContext('2d').getImageData(100, 20, 1, 1).data[0] > before[0][0]
      );
    },
    { selector, before },
  );
  const preview = await read(selector);
  assert.deepEqual(preview[1], before[1], 'bright detail is unchanged');
  assert.deepEqual(await read('#image'), before, 'preview must not mutate the artwork');
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await read('#image'), preview, 'Auto recipe applied without any manual edit');
  await page.locator('#undo').click();
  assert.deepEqual(await read('#image'), before);
  await page.locator('#redo').click();
  assert.deepEqual(await read('#image'), preview);
  console.log('Backlit Auto: visible shadow recovery, exact highlight, Apply and Undo/Redo passed');
}
