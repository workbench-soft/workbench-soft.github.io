import assert from 'node:assert/strict';
import { createHash, X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';

export function localAudioTLS(origin: string, release?: string) {
  const url = new URL(origin);
  return (
    !release &&
    url.origin === origin &&
    url.protocol === 'https:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  );
}

export function audioFixtureTLSArgs(origin: string, release: string | undefined, certificateFile?: string) {
  if (!certificateFile) return [];
  assert.ok(
    localAudioTLS(origin, release),
    'KINETIC_AUDIO_TLS_CERT requires a fresh HTTPS loopback fixture without a release claim',
  );
  const certificate = new X509Certificate(readFileSync(certificateFile));
  const hostname = new URL(origin).hostname.replace(/^\[|\]$/g, '');
  assert.ok(
    isIP(hostname) ? certificate.checkIP(hostname) : certificate.checkHost(hostname, { subject: 'never' }),
    'KINETIC_AUDIO_TLS_CERT must match the fixture hostname',
  );
  const publicKey = certificate.publicKey.export({ type: 'spki', format: 'der' });
  const pin = createHash('sha256').update(publicKey).digest('base64');
  return ['--ignore-certificate-errors-spki-list=' + pin];
}
