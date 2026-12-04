import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { configureAudioContexts } from './kinetic-audio-context.ts';

export function validateAudioOrigin(origin: string, release?: string) {
  const url = new URL(origin);
  assert.equal(url.origin, origin, 'Audio acceptance requires a canonical origin without a path');
  if (url.hostname === 'games.workbench-soft.com')
    assert.ok(release, 'Production audio acceptance requires KINETIC_RELEASE_SHA');
}

export function localAudioTLS(origin: string, release?: string) {
  const url = new URL(origin);
  return (
    !release &&
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  );
}

export async function audioBrowser(name: string, origin: string, release?: string) {
  assert.ok(name === 'chromium' || name === 'firefox' || name === 'webkit', 'Unsupported audio test browser');
  const browser = await { chromium, firefox, webkit }[name].launch(
    name === 'chromium'
      ? { args: ['--enable-unsafe-swiftshader'] }
      : name === 'firefox'
        ? { firefoxUserPrefs: { 'network.proxy.allow_hijacking_localhost': true } }
        : {},
  );
  // Local HTTPS preserves the production Secure cookie. Its generated certificate
  // is accepted only in fresh loopback test contexts, never a production run.
  configureAudioContexts(browser, origin, localAudioTLS(origin, release));
  return browser;
}
