import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { launchAccessibilityBrowser } from './kinetic-a11y-browser.ts';
import { accessibilityCases, accessibilityCase, ordinaryMedia } from './kinetic-a11y-matrix.ts';
import { accessibilityFixture } from './kinetic-a11y-fixture.ts';
import { nativeFullscreen } from './kinetic-a11y-fullscreen.ts';
import { nativeBrowserState } from './kinetic-a11y-native.ts';
import { accessibilityObservations, accessibilityShot, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';
import { axeInventory } from './kinetic-a11y-axe.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
assert.ok(['http://127.0.0.1:8787', 'https://games.workbench-soft.com'].includes(origin));
requireLiveRunner(origin);
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
const production = origin.startsWith('https:');
const releaseIdentity = { required: production, before: !production, after: !production };
if (production) {
  assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA);
  await verifyProductionRelease(sourceSha);
  releaseIdentity.before = true;
}
const { context, page, worker, close } = await launchAccessibilityBrowser();
const watch = watchHistory(page),
  failures: string[] = [],
  browserErrors: string[] = [],
  passed: string[] = [];
const browser = context.browser()!.version(),
  started = performance.now();
page.on('pageerror', (error) => browserErrors.push(error.message));

async function runCase(name: string, action: () => Promise<void>) {
  console.log('Accessibility acceptance: ' + name);
  try {
    await action();
    passed.push(name);
  } catch (error) {
    const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
    failures.push(name + ': ' + message);
    console.error(name, message);
    await accessibilityShot(page, name + '-failure').catch(() => undefined);
  }
}

try {
  for (const entry of accessibilityCases)
    await runCase(entry.name, () => accessibilityCase(page, worker, watch, origin, entry));
  await runCase('native-fullscreen', async () => {
    await nativeBrowserState(worker, { zoom: 1, normalWindow: true });
    await page.emulateMedia(ordinaryMedia);
    await accessibilityFixture(page, watch, origin);
    await nativeFullscreen(page, worker, watch);
  });
  if (production)
    await runCase('deployed-source-after', async () => {
      await verifyProductionRelease(sourceSha);
      releaseIdentity.after = true;
    });
} finally {
  try {
    await saveAccessibilityEvidence('acceptance', {
      schemaVersion: 1,
      check: 'kinetic-w07-accessibility',
      sourceSha,
      origin,
      browser,
      releaseIdentity,
      milliseconds: performance.now() - started,
      axe: axeInventory,
      passed,
      failures,
      browserErrors,
      observations: accessibilityObservations,
      limitations: [
        'Headed Linux Chromium on a virtual X11 display; no physical touch device or GPU latency claim.',
        'Actual native window fullscreen; each transition records F11 or Chrome window API, without an app fullscreen feature.',
        'Forced-colors and contrast media emulation do not certify Windows system themes.',
        'Computed accessibility trees and axe are not NVDA, VoiceOver or TalkBack acceptance.',
        'No mobile operating-system virtual keyboard is present in this environment.',
      ],
    });
  } finally {
    await close();
  }
}
assert.deepEqual(browserErrors, []);
assert.deepEqual(failures, []);
console.log('Kinetic native zoom, fullscreen, contrast, keyboard and computed-accessibility acceptance passed.');
