import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { registerApp } from '../scripts/setup-browser.mjs';
test('owner wizard binds the local manifest callback to one unpredictable state', async () => {
  let validated = false;
  const app = await registerApp({
    open: async (url: string) => {
      const response = await fetch(url);
      const html = await response.text();
      const state = html.match(/apps\/new\?state=([A-Za-z0-9_-]+)/)![1];
      const base = new URL(url).origin;
      const invalid = await fetch(`${base}/callback?state=${'x'.repeat(43)}&code=valid-code`);
      assert.equal(invalid.status, 403);
      const unicode = await fetch(`${base}/callback?state=${'é'.repeat(43)}&code=valid-code`);
      assert.equal(unicode.status, 403);
      const good = await fetch(`${base}/callback?state=${state}&code=valid-code`);
      assert.equal(good.status, 200);
      const replay = await fetch(`${base}/callback?state=${state}&code=valid-code`);
      assert.equal(replay.status, 403);
      assert.match(html, /workbench-soft\/settings\/apps\/new/);
      assert.match(html, /runners.workbench-soft.com\/oauth\/callback/);
      validated = true;
    },
    fetch: async (url: string, init: RequestInit) => {
      assert.equal(url, 'https://api.github.com/app-manifests/valid-code/conversions');
      assert.equal(init.method, 'POST');
      assert.equal(init.redirect, 'error');
      return Response.json({
        id: 42,
        client_id: 'client',
        client_secret: 'private-secret',
        pem: '-----BEGIN PRIVATE KEY-----',
        slug: 'workbench-runner',
        owner: { login: 'workbench-soft', type: 'Organization' },
      });
    },
  });
  assert.equal(validated, true);
  assert.equal(app.slug, 'workbench-runner');
});
test('manifest requests only runner management and member lookup with no webhook or repository access', async () => {
  const manifest = JSON.parse(await readFile(new URL('../app-manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest.default_permissions, { members: 'read', organization_self_hosted_runners: 'write' });
  assert.equal(manifest.public, false);
  assert.equal(manifest.hook_attributes.active, false);
  assert.deepEqual(manifest.callback_urls, ['https://runners.workbench-soft.com/oauth/callback']);
});
