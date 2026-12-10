import assert from 'node:assert/strict';
import test from 'node:test';
import { observePaintNavigation, paintEngineDigest } from './paint-release-navigation.mjs';

const url = 'https://example.test/paint/';
const release = 'a'.repeat(40);
const engine = Buffer.from('editor engine');

function setup(navigations) {
  const response = { ok: () => true };
  let acceptsEngine;
  let served;
  const page = {
    waitForResponse(predicate) {
      acceptsEngine = predicate;
      return {
        then(resolve) {
          resolve({ ok: () => true, body: async () => served.bytes ?? engine });
        },
      };
    },
    goto() {
      assert.equal(this, page);
      assert.equal(acceptsEngine({ url: () => 'https://other.test/paint/editor-engine.js' }), false);
      assert.equal(acceptsEngine({ url: () => url + 'editor-engine.js?v=1' }), true);
      served = navigations.shift();
      return response;
    },
    reload() {
      return this.goto();
    },
    locator(selector) {
      assert.equal(this, page);
      assert.equal(selector, 'meta[name="paint-release"]');
      return { getAttribute: async () => served.marker };
    },
  };
  return { page: observePaintNavigation(page, url, release, paintEngineDigest(engine)), response };
}

test('initial navigation and a reload both verify the exact build', async () => {
  const { page, response } = setup([{ marker: release }, { marker: release }]);
  assert.equal(await page.goto(url), response);
  assert.equal(await page.reload(), response);
});

test('a different document during a scenario fails even if the original release returns', async () => {
  const { page } = setup([{ marker: release }, { marker: 'b'.repeat(40) }, { marker: release }]);
  await page.goto(url);
  await assert.rejects(page.reload(), /Paint document matches the deployed revision/);
  await page.reload();
});

test('a reload with stale engine bytes fails despite a correct document marker', async () => {
  const { page } = setup([{ marker: release }, { marker: release, bytes: Buffer.from('stale engine') }]);
  await page.goto(url);
  await assert.rejects(page.reload(), /Paint engine matches the deployed revision/);
});
