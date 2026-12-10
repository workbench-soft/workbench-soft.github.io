import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const paintEngineDigest = (bytes) => createHash('sha256').update(bytes).digest('hex');

// The reusable browser scenarios own their navigation. Observe the actual
// document and engine they use, including recovery reloads.
export function observePaintNavigation(page, url, release, expectedDigest) {
  const engineUrl = new URL('/paint/editor-engine.js', url);
  const isEditorEngine = (response) => {
    const received = new URL(response.url());
    return received.origin === engineUrl.origin && received.pathname === engineUrl.pathname;
  };

  async function verifyNavigation(navigate, args) {
    const [asset, response] = await Promise.all([
      page.waitForResponse(isEditorEngine, { timeout: 15_000 }),
      navigate.apply(page, args),
    ]);
    assert.ok(response?.ok(), 'Paint document responds successfully');
    assert.ok(asset.ok(), 'Paint engine responds successfully');
    const marker = await page.locator('meta[name="paint-release"]').getAttribute('content', { timeout: 5000 });
    assert.equal(marker, release, 'Paint document matches the deployed revision');
    assert.equal(paintEngineDigest(await asset.body()), expectedDigest, 'Paint engine matches the deployed revision');
    return response;
  }

  return new Proxy(page, {
    get(target, key) {
      const value = Reflect.get(target, key);
      if (key === 'goto' || key === 'reload') return (...args) => verifyNavigation(value, args);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}
