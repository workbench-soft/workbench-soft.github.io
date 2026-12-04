import { describe, expect, it } from 'vitest';
import { localAudioTLS, validateAudioOrigin } from './kinetic-audio-browser.ts';

describe('Local audio HTTPS fixture boundary', () => {
  it.each(['https://localhost:8787', 'https://127.0.0.1:8793', 'https://[::1]:8787'])(
    'accepts the generated certificate only for %s without a release claim',
    (origin) => {
      expect(localAudioTLS(origin)).toBe(true);
      expect(localAudioTLS(origin, 'a'.repeat(40))).toBe(false);
    },
  );
  it.each([
    'https://games.workbench-soft.com',
    'http://localhost:8787',
    'https://localhost.example.com',
    'https://127.0.0.1.example.com',
    'https://username@localhost',
    'https://localhost@external.example',
  ])('keeps certificate verification for %s', (origin) => {
    expect(localAudioTLS(origin)).toBe(false);
  });
  it('rejects a production claim without a source commit and non-origin inputs', () => {
    expect(() => validateAudioOrigin('https://games.workbench-soft.com')).toThrow('KINETIC_RELEASE_SHA');
    expect(() => validateAudioOrigin('https://games.workbench-soft.com', 'a'.repeat(40))).not.toThrow();
    expect(() => validateAudioOrigin('https://games.workbench-soft.com/path')).toThrow('canonical origin');
    expect(() => validateAudioOrigin('https://games.workbench-soft.com/')).toThrow('canonical origin');
    expect(() => validateAudioOrigin('http://127.0.0.1:8787')).not.toThrow();
  });
});
