import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:8787';

// Simulate a native bridge without the SecureStorage plugin against the enabled isolated Worker.
// The bundle must keep the profile disabled rather than fall back to browser storage.
// This verifies the bundled web client boundary, not a physical native device.
export async function verifyNativeProfileUnavailable() {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    // @capacitor/core replaces globalThis.Capacitor and detects Android from androidBridge,
    // so a read-only fake global throws at import and blanks the page.
    await context.addInitScript(() => {
      Object.assign(globalThis, { androidBridge: { postMessage: () => undefined } });
    });
    const page = await context.newPage();
    let requests = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/games/profile/kinetic/')) requests++;
    });
    assert.equal((await page.goto(origin + '/games/kinetic-profile/'))?.status(), 200);
    await page.getByText('Guest profiles are currently unavailable.', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Refresh profile status' }).click();
    await page.getByText('Guest profiles are currently unavailable.', { exact: true }).waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Code from another device' }).count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Create guest profile' }).count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Delete guest profile' }).count(), 0);
    assert.equal(requests, 0, 'Native bundle without secure storage never contacts the profile API');
  } finally {
    await browser.close();
  }
}
