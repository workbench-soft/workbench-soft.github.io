import assert from 'node:assert/strict';
import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto';
import { test } from 'node:test';
import { appJwt } from '../src/app-jwt.ts';
import type { Env } from '../src/types.ts';
test('signs a short-lived App JWT using GitHub PKCS1 and PKCS8 private keys', async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  for (const type of ['pkcs1', 'pkcs8'] as const) {
    const jwt = await appJwt({
      GITHUB_APP_ID: '42',
      GITHUB_CLIENT_ID: 'client',
      GITHUB_CLIENT_SECRET: 'secret',
      GITHUB_APP_PRIVATE_KEY: privateKey.export({ type, format: 'pem' }).toString(),
    } as Env);
    const [header, payload, signature] = jwt.split('.');
    assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url').toString()), { alg: 'RS256', typ: 'JWT' });
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
    assert.equal(claims.iss, '42');
    assert.equal(claims.exp - claims.iat, 600);
    assert.equal(
      verify(
        'RSA-SHA256',
        Buffer.from(`${header}.${payload}`),
        createPublicKey(privateKey),
        Buffer.from(signature, 'base64url'),
      ),
      true,
    );
  }
});
