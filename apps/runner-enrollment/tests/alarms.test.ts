import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EnrollmentSession } from '../src/session.ts';
import { EnrollmentLimiter } from '../src/limiter.ts';
import { MemoryStorage } from './storage.ts';
import type { Env } from '../src/types.ts';
test('a stale alarm cannot erase the completion window extended during credential delivery', async () => {
  const storage = new MemoryStorage();
  const object = new EnrollmentSession({ storage } as unknown as DurableObjectState, {} as Env);
  const expiresAt = Date.now() + 60000;
  await storage.put('session', { stage: 'consumed', expiresAt });
  await object.alarm();
  assert.equal(storage.alarm, expiresAt);
  assert.ok(await storage.get('session'));
  await storage.put('session', { expiresAt: Date.now() - 1 });
  await object.alarm();
  assert.equal(await storage.get('session'), undefined);
});
test('a stale rate-limit alarm cannot replenish a recently used bucket', async () => {
  const storage = new MemoryStorage();
  const object = new EnrollmentLimiter({ storage } as unknown as DurableObjectState);
  const request = () =>
    new Request('https://limit.internal/', {
      method: 'POST',
      body: JSON.stringify({ capacity: 1, period: 3600000 }),
    });
  assert.equal((await object.fetch(request())).status, 200);
  await object.alarm();
  assert.equal((await object.fetch(request())).status, 429);
});
