import { test } from 'node:test';
import { startService } from './helpers.mjs';
import { negotiated } from './v3-fixture.mjs';
import { run as layers } from './cases-v3/layers.mjs';
import { run as forged } from './cases-v3/layers-forged.mjs';
import { run as lifecycle } from './cases-v3/lifecycle.mjs';
import { run as results } from './cases-v3/results.mjs';

test('real Workers v3: layer edits', { timeout: 120_000 }, async (t) => {
  const raw = await startService({ enableV3: true });
  t.after(() => raw.close());
  const context = { service: negotiated(raw) };
  await layers(t, context);
  await forged(t, context);
  await lifecycle(t, context);
  await results(t, context);
});
