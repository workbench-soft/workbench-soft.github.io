import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { audioFixtureTLSArgs } from './kinetic-audio-tls.ts';

const certificate = fileURLToPath(new URL('./fixtures/kinetic-audio-local-cert.pem', import.meta.url));
// Independently derived with openssl x509/pkey/dgst, using the public fixture only.
const pin = '--ignore-certificate-errors-spki-list=DyHdHQ5TZxn98QFyFHPMVDdtLuo1PatIoNV3oFkVnFM=';

describe('Exact certificate trust for local audio acceptance', () => {
  it.each(['https://localhost:8787', 'https://127.0.0.1:8787'])('derives the exact public-key pin for %s', (origin) =>
    expect(audioFixtureTLSArgs(origin, undefined, certificate)).toEqual([pin]),
  );
  it('does not enable certificate exceptions without an explicit fixture file', () => {
    expect(audioFixtureTLSArgs('https://localhost:8787', undefined)).toEqual([]);
    expect(audioFixtureTLSArgs('https://games.workbench-soft.com', 'a'.repeat(40))).toEqual([]);
  });
  it.each([
    'https://games.workbench-soft.com',
    'http://127.0.0.1:8787',
    'https://127.0.0.1.example.com',
    'https://username@localhost:8787',
    'https://localhost:8787/path',
    'https://localhost:8787?fixture=true',
    'https://localhost:8787#fragment',
  ])('rejects fixture trust for %s before reading any file', (origin) => {
    expect(() => audioFixtureTLSArgs(origin, undefined, 'missing')).toThrow('fresh HTTPS loopback');
  });
  it('rejects local release claims and certificates for another local address', () => {
    expect(() => audioFixtureTLSArgs('https://localhost:8787', 'a'.repeat(40), certificate)).toThrow('release');
    expect(() => audioFixtureTLSArgs('https://[::1]:8787', undefined, certificate)).toThrow('hostname');
  });
  it('fails closed for an absent or malformed certificate', () => {
    expect(() => audioFixtureTLSArgs('https://localhost:8787', undefined, 'missing')).toThrow('ENOENT');
    expect(() => audioFixtureTLSArgs('https://localhost:8787', undefined, fileURLToPath(import.meta.url))).toThrow(
      'PEM',
    );
  });
});
