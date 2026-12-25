import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { addPaintStyles } from './paint-browser-styles.mjs';
import { verifyRoomConsent } from './paint-browser-room-consent.mjs';
import { verifyRoomManagement } from './paint-browser-room-management.mjs';
import { verifyRoomRecovery } from './paint-browser-room-recovery.mjs';
import { verifyRoomStatus } from './paint-browser-room-status.mjs';
import { verifyHistoricalRoomStatus } from './paint-browser-room-status-historical.mjs';

// The page holds the sharing controls alone, with an injected port in place of a room service.
export async function openRoomControls(browser, options) {
  const require = createRequire(import.meta.url);
  const astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json'));
  const { build } = vite('esbuild');
  const result = await build({
    entryPoints: ['scripts/paint-browser-room-controls-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    write: false,
  });
  const tools = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(10000);
  await page.setContent(
    '<!doctype html><html lang="en"><head><title>Paint sharing UI test</title></head><body data-wbs-theme="paint-dark"><header></header><main><button id="stage">Artwork canvas</button></main></body></html>',
  );
  await addPaintStyles(page, build);
  await page.addScriptTag({ content: result.outputFiles[0].text });
  await page.addScriptTag({ path: tools.resolve('axe-core/axe.min.js') });
  await page.locator('header a').first().waitFor();
  return { page, errors };
}

export async function verifyRoomControls(browser) {
  const { page, errors } = await openRoomControls(browser, { viewport: { width: 1280, height: 900 } });
  try {
    await page.getByRole('link', { name: 'Workbench Soft home' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Share', exact: true }).count(), 0);
    await page.evaluate(() => window.paintRoomControls.attach());
    await page.getByRole('button', { name: 'Share', exact: true }).waitFor();
    await verifyRoomConsent(page);
    await verifyRoomManagement(page);
    await verifyRoomRecovery(page);
    await verifyRoomStatus(page);
    await verifyHistoricalRoomStatus(page);
    await page.evaluate(() => window.paintRoomControls.withdraw());
    assert.equal(await page.getByRole('button', { name: 'Share', exact: true }).count(), 0);
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.deepEqual(errors, [], 'Shared-room controls produce no uncaught browser errors');
    console.log(
      'Shared-room UI: consent, stale preview, owner permissions, revocation, cached recovery, focus and accessibility passed (injected test capability; no service claim)',
    );
  } finally {
    await page.close();
  }
}
