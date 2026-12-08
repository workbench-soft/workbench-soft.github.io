import assert from 'node:assert/strict';
import { build } from 'esbuild';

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
    const cases = await page.evaluate(async () => ({
      layer: await window.paintFullScopes.verifyLayerScopeTarget(),
      composition: await window.paintFullScopes.verifyCompositionScopeTarget(),
      sessions: await window.paintFullScopes.verifyFullScopeSessions(),
    }));
    assert.equal(cases.layer, 5);
    assert.equal(cases.sessions, 8);
    assert.equal(cases.composition.cases, 9);
    assert.equal(cases.composition.scratchCanvases, 18);
    assert.ok(cases.composition.maxPixels <= 65_536);
    console.log(
      'Full-resolution layer and composition scopes: exact densities, bounded canvases and cancellation passed',
    );
  } finally {
    await page.close();
  }
}
