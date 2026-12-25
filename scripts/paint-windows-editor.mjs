import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { verifyPaintFunctionalChecks } from './paint-browser-functional-checks.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';

/** The functional checks of the editor in the installed Chrome, against the offline launcher. */
export async function verifyOfflineEditor(chromium, axe, { url, origin }) {
  const { available } = await (await fetch(`${origin}/paint/ai/status`)).json();
  assert.equal(available, false, 'private AI stays off without a network');
  // A graphics card rounds a half-transparent layer by 1 level, so exact colors need a plain canvas.
  const args = ['--disable-accelerated-2d-canvas'];
  const browser = await chromium.launch({ channel: 'chrome', args });
  try {
    const { page, errors } = await bootstrapPaintPage(browser, url);
    await verifyPaintFunctionalChecks({ browser, url, page, axe, audit: await createPaintAudit(page, axe) });
    assert.deepEqual(errors, [], 'no uncaught errors in the editor checks');
  } finally {
    await browser.close();
  }
}
