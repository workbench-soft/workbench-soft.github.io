import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function toolbarSmoke(a: Page, b: Page) {
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  assert.equal(await a.locator('#orbit').getAttribute('aria-pressed'), 'true');
  assert.equal(await a.locator('#pan').getAttribute('aria-pressed'), 'true');
  assert.equal(await b.locator('#orbit').getAttribute('aria-pressed'), 'false');
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  assert.equal(await a.locator('#select').getAttribute('aria-pressed'), 'true');
  // Orbit toggles now fit the scene. Restore the workshop camera before later
  // shared-room scenarios place reference parts at the visible centre.
  await a.locator('#view-options').selectOption('reset-view');
}
