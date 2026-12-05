import assert from 'node:assert/strict';
import { collaborationBundle, collaborationPage, digest, exportEncoded } from './paint-browser-collaboration-utils.mjs';
import { expectTemporaryTool } from './paint-browser-temporary-tools-fixture.mjs';

export async function verifyTemporaryAccess(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  try {
    const page = await collaborationPage(context, url, await collaborationBundle(), errors);
    assert.equal(await page.evaluate(() => window.paintCollaboration.initialize()), true);
    await page.locator('[data-tool="brush"]').click();
    const pixels = await digest(page);
    const updates = await exportEncoded(page);
    await page.locator('#stage').focus();
    await page.keyboard.down('Alt');
    await expectTemporaryTool(page, 'brush');
    assert.match(await page.locator('#status').textContent(), /not yet connected to shared editing/);
    await page.locator('[data-tool="pencil"]').click();
    await expectTemporaryTool(page, 'pencil');
    await page.keyboard.up('Alt');
    await expectTemporaryTool(page, 'pencil');
    assert.equal(await digest(page), pixels, 'Rejected temporary activation does not edit shared pixels');
    assert.deepEqual(await exportEncoded(page), updates, 'Rejected activation creates no shared operations');
    assert.deepEqual(await page.evaluate(() => window.paintCollaboration.errors()), []);
    assert.deepEqual(errors, [], 'Shared temporary-tool guard reports no uncaught errors');
  } finally {
    await context.close();
  }
}
