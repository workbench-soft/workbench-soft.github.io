import { test } from 'node:test';
import { assert, startService } from './helpers.mjs';
import { negotiated, reservation } from './v3-fixture.mjs';
import { run as initialization } from './cases-v3/initialization.mjs';
import { run as negotiation } from './cases-v3/negotiation.mjs';
import { run as presence } from './cases-v3/presence.mjs';
import { run as commit } from './cases-v3/commit.mjs';
import { run as restart } from './cases-v3/restart.mjs';
import { run as raster } from './cases-v3/raster.mjs';

test('v3 reservation is disabled by default', async (t) => {
  const service = await startService();
  t.after(() => service.close());
  const response = await negotiated(service).request('/rooms', { method: 'POST', json: reservation() });
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error, 'document-version-not-enabled');
});

test('real Workers v3: negotiated correction commits and durable recovery', { timeout: 120_000 }, async (t) => {
  const raw = await startService({ enableV3: true });
  t.after(() => raw.close());
  const context = { raw, service: negotiated(raw) };
  await initialization(t, context);
  await negotiation(t, context);
  await presence(t, context);
  await commit(t, context);
  await restart(t, context);
  await raster(t, context);
  context.f.doc.destroy();
});
