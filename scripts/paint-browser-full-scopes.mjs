import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { engine, step } from './paint-browser-engine-steps.mjs';

// WebKit on Linux blends a canvas over 65,536 px on another path than a small one, and the two round
// differently. The strips stay below that size and the whole picture is above it.
const allowed = engine === 'webkit' ? 0.02 : 0;

async function verifyCompositionScopes(page) {
  if (allowed) console.log(`${engine} allows ${allowed} of a scope to differ: it rounds small canvases differently`);
  const composition = await page.evaluate(
    (allowed) => window.paintFullScopes.verifyCompositionScopeTarget(allowed),
    allowed,
  );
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
    assert.equal(await page.evaluate((allowed) => window.paintFullScopes.verifyFullScopeSessions(allowed), allowed), 8);
    await step(verifyCompositionScopes, page);
    console.log(
      'Full-resolution layer and composition scopes: exact densities, bounded canvases and cancellation passed',
    );
  } finally {
    await page.close();
  }
}
