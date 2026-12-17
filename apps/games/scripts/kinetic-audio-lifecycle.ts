import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { closePanels, openPanel } from './kinetic-panel-smoke-support.ts';
import { audioSnapshot, audioVisibility, audioVoices, soundLevel } from './kinetic-audio-support.ts';
import type { audioConnection } from './kinetic-audio-fixture.ts';

type Connection = Awaited<ReturnType<typeof audioConnection>>;
export async function audioLifecycle(page: Page, connection: Connection) {
  await openPanel(page, 'inspector');
  if ((await page.locator('#sound').getAttribute('aria-pressed')) === 'false') await page.locator('#sound').click();
  await closePanels(page);
  await page.locator('#play').click();
  await audioVoices(page, 4);
  await soundLevel(page, 'sound-effects-volume', 0);
  await audioVoices(page, 0);
  await soundLevel(page, 'sound-music-volume', 40);
  await audioVoices(page, 1, 2);
  await soundLevel(page, 'sound-music-volume', 0);
  await audioVoices(page, 0);
  await soundLevel(page, 'sound-effects-volume', 35);
  await audioVoices(page, 4);
  await closePanels(page);
  await page.locator('#pause').click();
  await audioVoices(page, 0);
  assert.equal((await audioSnapshot(page)).connected, 0, 'Pause disconnects device and music sources');
  await page.locator('#reset').click();
  await audioVoices(page, 0);
  const idle = (await audioSnapshot(page)).started;
  await page.waitForTimeout(200);
  assert.equal((await audioSnapshot(page)).started, idle, 'Idle editor schedules no audio voices');
  await page.locator('#play').click();
  await audioVoices(page, 4);
  await audioVisibility(page, true);
  await audioVoices(page, 0);
  await page.waitForFunction(() => window.kineticAudioProbe.contexts.every((context) => context.state === 'suspended'));
  await audioVisibility(page, false);
  await audioVoices(page, 4);
  await openPanel(page, 'inspector');
  await page.locator('#sound').click();
  await audioVoices(page, 0);
  await page.waitForFunction(() => window.kineticAudioProbe.contexts.every((context) => context.state === 'suspended'));
  await page.locator('#sound').click();
  await audioVoices(page, 4);
  const beforeRecovery = await audioSnapshot(page);
  connection.disconnect();
  await page.waitForFunction(() => document.getElementById('status')?.textContent !== 'Connected');
  await audioVoices(page, 0);
  await page.waitForFunction(() => window.kineticAudioProbe.contexts.every((context) => context.state === 'suspended'));
  connection.reconnect();
  await connected(page);
  await audioVoices(page, 4);
  const afterRecovery = await audioSnapshot(page);
  assert.equal(afterRecovery.contexts, beforeRecovery.contexts, 'Recovery reuses existing audio contexts');
  assert.equal(afterRecovery.closed, beforeRecovery.closed, 'Recovery does not close an existing audio context');
  await closePanels(page);
  await page.locator('#reset').click();
  await audioVoices(page, 0);
  const snapshot = await audioSnapshot(page);
  assert.ok(snapshot.peak <= 14, 'Real WebAudio sources remain within the 14-voice bound: ' + snapshot.peak);
  assert.equal(snapshot.connected, 0, 'Reset disconnects all oscillator nodes');
  return snapshot;
}

export async function audioTeardown(page: Page, origin: string) {
  await page.evaluate(() => {
    window.addEventListener('pagehide', () => {
      const probe = window.kineticAudioProbe;
      sessionStorage.setItem(
        'kinetic-audio-teardown-proof',
        JSON.stringify({
          closed: probe.closed,
          connected: probe.sources.filter((source) => source.connected).length,
        }),
      );
    });
  });
  await page.goto(origin + '/games/');
  const proof = await page.evaluate(() => JSON.parse(sessionStorage.getItem('kinetic-audio-teardown-proof') ?? 'null'));
  assert.ok(proof, 'Actual page navigation runs the audio teardown handler');
  assert.equal(proof.closed, 1, 'Actual page navigation closes its AudioContext');
  assert.equal(proof.connected, 0, 'Actual page navigation leaves no connected source nodes');
}
