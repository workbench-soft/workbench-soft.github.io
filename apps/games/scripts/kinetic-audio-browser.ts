import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { configureAudioContexts } from './kinetic-audio-context.ts';
import { audioFixtureTLSArgs, localAudioTLS } from './kinetic-audio-tls.ts';

export { localAudioTLS } from './kinetic-audio-tls.ts';

export function validateAudioOrigin(origin: string, release?: string) {
  const url = new URL(origin);
  assert.equal(url.origin, origin, 'Audio acceptance requires a canonical origin without a path');
  if (url.hostname === 'games.workbench-soft.com')
    assert.ok(release, 'Production audio acceptance requires KINETIC_RELEASE_SHA');
}

export async function audioBrowser(name: string, origin: string, release?: string) {
  assert.ok(name === 'chromium' || name === 'firefox' || name === 'webkit', 'Unsupported audio test browser');
  validateAudioOrigin(origin, release);
  const certificateArgs = audioFixtureTLSArgs(origin, release, process.env.KINETIC_AUDIO_TLS_CERT);
  const localTLS = localAudioTLS(origin, release);
  if (name === 'chromium' && localTLS)
    assert.ok(certificateArgs.length, 'Chromium HTTPS loopback acceptance requires KINETIC_AUDIO_TLS_CERT');
  const browser = await { chromium, firefox, webkit }[name].launch(
    name === 'chromium'
      ? { args: ['--enable-unsafe-swiftshader', ...certificateArgs] }
      : name === 'firefox'
        ? { firefoxUserPrefs: { 'network.proxy.allow_hijacking_localhost': true } }
        : {},
  );
  // Chromium's page certificate bypass misses worker registration. Its exact
  // fixture-key pin covers both while keeping context TLS verification enabled.
  configureAudioContexts(browser, origin, localTLS && name !== 'chromium');
  return browser;
}
