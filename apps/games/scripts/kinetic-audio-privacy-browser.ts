import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { chromium, firefox, webkit, type Browser } from 'playwright';
import { audioFixtureTLSArgs } from './kinetic-audio-tls.ts';
import { audioPrivacyFixture } from './kinetic-audio-privacy-fixture.ts';
import { audioPrivacyNative } from './kinetic-audio-privacy-native.ts';
import { audioWorkerPrivacyAssets } from './kinetic-audio-privacy-assets.ts';

const name = process.env.KINETIC_AUDIO_BROWSER ?? 'chromium';
assert.ok(name === 'chromium' || name === 'firefox' || name === 'webkit');
assert.ok(!process.env.KINETIC_RELEASE_SHA, 'The counted privacy fixture never targets a production release');
const certificate = process.env.KINETIC_AUDIO_TLS_CERT,
  key = process.env.KINETIC_AUDIO_TLS_KEY;
assert.ok(certificate && key, 'The local privacy fixture requires its generated certificate and private key');
const fixture = await audioPrivacyFixture(certificate, key);
let browser: Browser | undefined;
let report: object = {};
let failure: unknown;
try {
  browser = await { chromium, firefox, webkit }[name].launch(
    name === 'chromium'
      ? { args: audioFixtureTLSArgs(fixture.origin, undefined, certificate) }
      : name === 'firefox'
        ? { firefoxUserPrefs: { 'network.proxy.allow_hijacking_localhost': true } }
        : {},
  );
  const controlledAssets = audioWorkerPrivacyAssets();
  report = { ...(await audioPrivacyNative(browser, fixture, name !== 'chromium')), controlledAssets };
} catch (error) {
  failure = error;
  report = { requestsAtFailure: fixture.requests, telemetryAtFailure: fixture.telemetry() };
} finally {
  for (const close of [() => browser?.close(), () => fixture.close()]) {
    try {
      await close();
    } catch (error) {
      failure ??= error;
    }
  }
}
const json = JSON.stringify(
  {
    check: 'kinetic-audio-privacy-fixture',
    browser: name,
    ...report,
    passed: !failure,
    error: failure instanceof Error ? failure.stack : failure ? String(failure) : '',
  },
  null,
  2,
);
if (process.env.KINETIC_AUDIO_REPORT) {
  const folder = dirname(process.env.KINETIC_AUDIO_REPORT);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'privacy-' + name + '.json'), json + '\n');
}
console.log(json);
if (failure) throw failure;
