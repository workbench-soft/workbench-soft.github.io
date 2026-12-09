import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { smokeShards } from './kinetic-smoke-shards.ts';

// KINETIC_SMOKE_SHARD picks one or more comma-separated shards; unset runs all.
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
const names = (process.env.KINETIC_SMOKE_SHARD || Object.keys(smokeShards).join(',')).split(',');
for (const name of names) assert.ok(Object.hasOwn(smokeShards, name), 'Unknown Kinetic smoke shard: ' + name);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const name of names) {
    const started = performance.now();
    await smokeShards[name](browser, origin);
    const elapsedMs = Math.round(performance.now() - started);
    console.log('KINETIC_SMOKE_SHARD ' + JSON.stringify({ shard: name, elapsedMs }));
  }
  console.log('Kinetic browser smoke passed: ' + names.join(', ') + '.');
} finally {
  await browser.close();
}
