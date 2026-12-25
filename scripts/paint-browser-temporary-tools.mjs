import assert from 'node:assert/strict';
import { step } from './paint-browser-engine-steps.mjs';
import { verifyTemporaryMouse } from './paint-browser-temporary-tools-mouse.mjs';
import { verifyTemporaryTouch } from './paint-browser-temporary-tools-touch.mjs';
import { verifyTemporaryCapture } from './paint-browser-temporary-tools-capture.mjs';
import { verifyTemporaryAccess } from './paint-browser-temporary-tools-access.mjs';
import { verifyTemporaryFocus } from './paint-browser-temporary-tools-focus.mjs';
import { verifyCloneAnchor } from './paint-browser-clone-anchor.mjs';

export async function verifyTemporaryTools(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#stage').focus();
    const original = await page.locator('#image').evaluate((canvas) => canvas.toDataURL());
    await verifyTemporaryFocus(page, original);
    await verifyTemporaryMouse(page, original);
    await step(verifyTemporaryTouch, page, original);
    await verifyTemporaryCapture(page, original);
    await verifyCloneAnchor(page, original);
    assert.deepEqual(errors, [], 'Temporary-tool gestures report no uncaught errors');
    await verifyTemporaryAccess(browser, url);
    console.log('Temporary tools: keyboard focus, mouse, touch, capture cancellation and shared rejection passed');
  } finally {
    await page.close();
  }
}
