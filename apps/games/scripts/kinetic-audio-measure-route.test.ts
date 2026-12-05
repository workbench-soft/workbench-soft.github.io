import { describe, expect, it } from 'vitest';
import { measurementAsset } from './kinetic-audio-measure-route.ts';

const origin = 'https://kinetic-audio.invalid';
const prefix = '/__kinetic_audio_measurements__/';
const key = 'current/src/kinetic/sound-engine.ts';
const sources = new Map([[key, 'export const test = true;']]);
const asset = (path: string, method = 'GET') => measurementAsset(origin + path, method, origin, sources);

describe('the isolated native audio fixture', () => {
  it('serves only an inert document and explicitly snapshotted source', () => {
    expect(asset(prefix)?.headers).toMatchObject({
      'Content-Security-Policy': "default-src 'none'; script-src 'self'",
    });
    expect(asset(prefix + key)).toMatchObject({ contentType: 'text/javascript', body: sources.get(key) });
  });

  it('rejects traversal, unlisted modules, parameters and write methods', () => {
    for (const path of [
      '/src/kinetic/sound-engine.ts',
      prefix + '../../package.json',
      prefix + '%2e%2e/%2e%2e/package.json',
      prefix + 'current/src/kinetic/sound.ts',
      prefix + key + '?file=package.json',
      prefix + 'current%2fsrc/kinetic/sound-engine.ts',
    ])
      expect(asset(path)).toBeUndefined();
    expect(asset(prefix + key, 'POST')).toBeUndefined();
  });

  it('rejects external origins even when the module path is allowlisted', () => {
    expect(measurementAsset('https://example.com' + prefix + key, 'GET', origin, sources)).toBeUndefined();
  });
});
