import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyRoomConsent } from './paint-browser-room-consent.mjs';
import { verifyRoomManagement } from './paint-browser-room-management.mjs';
import { verifyRoomRecovery } from './paint-browser-room-recovery.mjs';
import { verifyRoomStatus } from './paint-browser-room-status.mjs';

export async function verifyRoomControls(browser) {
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(10000);
  try {
    await page.setContent(
      '<!doctype html><html lang="en"><head><title>Paint sharing UI test</title></head><body><header></header><main><button id="stage">Artwork canvas</button></main></body></html>',
    );
    await page.addStyleTag({
      content: await readFile(new URL('../public/paint/styles/paint.css', import.meta.url), 'utf8'),
    });
    await page.addScriptTag({ content: result.outputFiles[0].text });
    await page.addScriptTag({ path: tools.resolve('axe-core/axe.min.js') });
    const home = page.getByRole('link', { name: /^WORKBENCH SOFT\s+Paint\s*\/\s*Studio$/i });
    await home.waitFor();
    assert.equal(await home.getAttribute('href'), '/');
    assert.equal(await page.getByRole('button', { name: 'Share', exact: true }).count(), 0);
    await page.evaluate(() => window.paintRoomControls.attach());
    await page.getByRole('button', { name: 'Share', exact: true }).waitFor();
    await verifyRoomConsent(page);
    await verifyRoomManagement(page);
    await verifyRoomRecovery(page);
    await verifyRoomStatus(page);
    await page.evaluate(() => window.paintRoomControls.withdraw());
    assert.equal(await page.getByRole('button', { name: 'Share', exact: true }).count(), 0);
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.deepEqual(errors, [], 'Shared-room controls produce no uncaught browser errors');
    console.log(
      'Shared-room UI: consent, stale preview, owner permissions, revocation, cached recovery, focus and accessibility passed (injected test capability; no service claim)',
    );
  } catch (error) {
    try {
      await mkdir('artifacts/paint-accessibility', { recursive: true });
      await page.screenshot({ path: 'artifacts/paint-accessibility/room-controls-failure.png' });
    } catch (captureError) {
      throw new AggregateError([error, captureError], 'Room controls failed and evidence could not be saved');
    }
    throw error;
  } finally {
    await page.close();
  }
}
