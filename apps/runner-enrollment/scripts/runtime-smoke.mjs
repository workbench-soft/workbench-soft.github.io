import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
const origin = 'https://runners.workbench-soft.com';
const worker = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: fileURLToPath(new URL('../dist/index.js', import.meta.url)),
    compatibilityDate: '2026-11-21',
    cf: false,
    host: '127.0.0.1',
    port: 0,
    durableObjects: {
      SESSIONS: { className: 'EnrollmentSession', useSQLite: true },
      LIMITS: { className: 'EnrollmentLimiter', useSQLite: true },
    },
  }),
);
try {
  const health = await worker.dispatchFetch(`${origin}/health`);
  assert.deepEqual(await health.json(), { ready: false });
  const secret = randomBytes(32).toString('base64url');
  const input = {
    machineName: 'Runtime smoke',
    platform: 'osx',
    arch: 'arm64',
    clientSecretHash: createHash('sha256').update(secret).digest('hex'),
  };
  const creation = await worker.dispatchFetch(`${origin}/v1/enrollments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  assert.equal(creation.status, 503, 'missing credentials must fail closed through the real rate-limit DO');
  const id = randomBytes(16).toString('hex');
  const namespace = await worker.getDurableObjectNamespace('SESSIONS');
  const object = namespace.get(namespace.idFromName(id));
  const initialized = await object.fetch('https://session.internal/initialize', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      id,
      stage: 'ready',
      expiresAt: Date.now() + 60000,
      login: 'runtime-test',
      runnerName: 'runtime-test-computer',
      credential: { token: 'synthetic-smoke-token-never-valid', expiresAt: new Date(Date.now() + 60000).toISOString() },
    }),
  });
  assert.equal(initialized.status, 201);
  const responses = await Promise.all(
    [1, 2].map(() =>
      worker.dispatchFetch(`${origin}/v1/enrollments/${id}`, {
        headers: { Authorization: `Bearer ${secret}` },
      }),
    ),
  );
  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 410]);
  const delivered = await responses.find((response) => response.status === 200).json();
  assert.equal(delivered.token, 'synthetic-smoke-token-never-valid');
  console.log(
    'Real Worker runtime passed: fail-closed readiness, SQLite rate limit, atomic one-time credential delivery.',
  );
} finally {
  await worker.dispose();
}
