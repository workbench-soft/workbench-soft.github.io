import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { audioFixtureTLSArgs } from './kinetic-audio-tls.ts';
import { tutorialSmoke } from './kinetic-tutorial-smoke.ts';

const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
const url = new URL(origin);
assert.equal(url.origin, origin, 'Use a canonical local fixture origin');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Tutorial runner requires a local fixture');
const certificateArgs = audioFixtureTLSArgs(origin, undefined, process.env.KINETIC_TUTORIAL_TLS_CERT);
if (url.protocol === 'https:') assert.ok(certificateArgs.length, 'HTTPS fixture requires its certificate pin');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', ...certificateArgs] });
try {
  await tutorialSmoke(browser, origin);
} finally {
  await browser.close();
}
