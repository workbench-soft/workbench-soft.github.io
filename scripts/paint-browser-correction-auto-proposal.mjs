import assert from 'node:assert/strict';
import { autoProbe, observeAutoWorker } from './paint-browser-correction-auto-probe.mjs';

export async function verifyAutoProposal(page, dialog, exposure) {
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
