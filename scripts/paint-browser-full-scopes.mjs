import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { step } from './paint-browser-engine-steps.mjs';

async function verifyCompositionScopes(page) {
  const composition = await page.evaluate(() => window.paintFullScopes.verifyCompositionScopeTarget());
  assert.equal(composition.cases, 9);
  assert.equal(composition.scratchCanvases, 18);
  assert.ok(composition.maxPixels <= 65_536);
}

export async function verifyFullScopeTargets(browser) {
  const result = await build({
    entryPoints: ['scripts/paint-browser-full-scopes-entry.ts'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    globalName: 'paintFullScopes',
    write: false,
  });
  const page = await browser.newPage();
  try {
    await page.addScriptTag({ content: result.outputFiles[0].text });
    assert.equal(await page.evaluate(() => window.paintFullScopes.verifyLayerScopeTarget()), 5);
    assert.equal(await page.evaluate(() => window.paintFullScopes.verifyFullScopeSessions()), 8);
    await step(verifyCompositionScopes, page);
    console.log(
      'Full-resolution layer and composition scopes: exact densities, bounded canvases and cancellation passed',
    );
  } finally {
    await page.close();
  }
}
