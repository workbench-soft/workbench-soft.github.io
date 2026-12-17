import { openFreeWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { installAudioProbe } from './kinetic-audio-probe.ts';
import { audioFixture, audioConnection } from './kinetic-audio-fixture.ts';
import { audioControls } from './kinetic-audio-controls.ts';
import { audioLifecycle, audioTeardown } from './kinetic-audio-lifecycle.ts';
import { localAudioSmoke } from './kinetic-audio-local.ts';

export async function audioSmoke(browser: Browser, origin: string) {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: browser.browserType().name() !== 'firefox',
    hasTouch: true,
    colorScheme: 'dark',
  });
  try {
    await installAudioProbe(desktop);
    await installAudioProbe(mobile);
    const a = await desktop.newPage();
    const b = await mobile.newPage();
    const errors: string[] = [];
    for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
    const connections = [await audioConnection(a), await audioConnection(b)];
    await openFreeWorkshop(a, origin);
    await connected(a);
    await audioFixture(a);
    await joinFreeWorkshop(a, b);
    await connected(b);
    console.log('Audio: desktop and touch mixer, local persistence and gesture gating');
    await audioControls(a, b);
    console.log('Audio: desktop loop/music limits and lifecycle');
    const resources = [await audioLifecycle(a, connections[0])];
    console.log('Audio: mobile loop/music limits and lifecycle');
    resources.push(await audioLifecycle(b, connections[1]));
    console.log('Audio: local projects, offline checkpoint restore and device loops at both viewports');
    const localResources = [await localAudioSmoke(a), await localAudioSmoke(b)];
    await audioTeardown(a, origin);
    await audioTeardown(b, origin);
    assert.deepEqual(errors, []);
    const report = {
      check: 'kinetic-audio',
      origin,
      passed: true,
      resources,
      localResources,
      viewports: ['1280x800 desktop', '390x844 touch viewport'],
      lifecycle: ['pause', 'reset', 'mute', 'disconnect/reconnect', 'visibility fixture', 'page navigation'],
      limits: 'Headless WebAudio verifies scheduling and resources; physical listening remains manual.',
    };
    console.log(JSON.stringify(report));
    return report;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
