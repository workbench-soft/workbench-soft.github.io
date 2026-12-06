import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import type { Page } from 'playwright';
import { audioPrivacyStats } from './kinetic-audio-privacy.ts';

export async function audioPrivacyProof(page: Page, origin: string) {
  const before = audioPrivacyStats(page.context());
  assert.ok(before?.active, 'The context privacy guard is installed before navigation');
  assert.equal((await page.goto(origin + '/games/'))?.status(), 200);
  let cspBlocks = 0;
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    cspBlocks = await page.evaluate(() => Number(document.documentElement.dataset.audioTelemetryBlocked ?? 0));
    if (cspBlocks || audioPrivacyStats(page.context())!.intercepted > before.intercepted) break;
    await setTimeout(50);
  }
  const after = audioPrivacyStats(page.context())!;
  assert.equal(await page.locator('meta[data-audio-test-privacy]').count(), 1);
  assert.equal(after.active, true);
  assert.equal(after.unguardedResponses, 0, 'No telemetry response bypasses the context guard');
  const intercepted = after.intercepted - before.intercepted;
  assert.ok(cspBlocks + intercepted > 0, 'The real analytics attempt is blocked or locally fulfilled');
  return {
    passed: true,
    intercepted,
    cspBlocks,
    unguardedResponses: after.unguardedResponses,
    method: 'Pre-navigation interception and native CSP; safe preload interceptions are reported',
  };
}
