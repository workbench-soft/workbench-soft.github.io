import assert from 'node:assert/strict';
import { snapshot, source } from './paint-browser-versioned-utils.mjs';

// Hold the cold dynamic import through Cancel and a replacement Generate.
// Neither the old request nor its eventual cleanup may own the new ticket.
export async function verifyCancelledInpaintLoad(owner, dialog, before, operationCount) {
  const url = new URL('/paint/modules/inpaint-generation.js', owner.url()).href;
  let resume;
  const gate = new Promise((resolve) => {
    resume = resolve;
  });
  const handler = async (route) => {
    await gate;
    await route.continue();
  };
  await owner.route(url, handler);
  try {
    await Promise.all([owner.waitForRequest(url), dialog.locator('#aiGenerate').click()]);
    await dialog.locator('#aiCancel').click();
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await source(owner), before, 'Cancel releases the ticket before the module finishes loading');
    assert.equal((await snapshot(owner)).operations.length, operationCount);
    await owner.locator('#aiFillSelection').click();
    await dialog.waitFor();
    await dialog.locator('#aiMode').selectOption('local');
    await dialog.locator('#aiGenerate').click();
  } finally {
    resume();
    await owner.unroute(url, handler);
  }
  await dialog.locator('#aiPreview').waitFor();
  assert.equal((await snapshot(owner)).operations.length, operationCount);
  console.log('Versioned Inpaint: cancelled cold import releases its own ticket and replacement preview survives');
}
