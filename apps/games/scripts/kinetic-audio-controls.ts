import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { audioShot, audioSnapshot, soundLevel } from './kinetic-audio-support.ts';

export async function audioControls(a: Page, b: Page) {
  for (const page of [a, b]) {
    assert.equal((await audioSnapshot(page)).contexts, 0, 'Fresh workshop creates no AudioContext');
    await openPanel(page, 'inspector');
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
    assert.equal(await page.getByRole('slider', { name: 'Master volume', exact: true }).inputValue(), '100');
    assert.equal(await page.getByRole('slider', { name: 'Effects volume', exact: true }).inputValue(), '100');
    assert.equal(await page.getByRole('slider', { name: 'Music volume', exact: true }).inputValue(), '0');
  }
  await soundLevel(a, 'sound-volume', 55);
  await soundLevel(a, 'sound-effects-volume', 35);
  await soundLevel(a, 'sound-music-volume', 25);
  assert.equal((await audioSnapshot(a)).contexts, 0, 'Muted volume edits do not start audio');
  await a.locator('#sound').click();
  await a.waitForFunction(() => window.kineticAudioProbe.contexts.some((context) => context.state === 'running'));
  assert.equal(await b.locator('#sound').getAttribute('aria-pressed'), 'false', 'Room peers keep independent mute');
  assert.equal(await b.locator('#sound-volume').inputValue(), '100', 'Room peers keep independent volume');
  await audioShot(a, 'kinetic-audio-desktop');
  await a.reload();
  await connected(a);
  assert.equal((await audioSnapshot(a)).contexts, 0, 'Remembered sound waits for a fresh page gesture');
  assert.equal(await a.locator('#sound').getAttribute('aria-pressed'), 'true');
  assert.equal(await a.locator('#sound-volume').inputValue(), '55');
  assert.equal(await a.locator('#sound-effects-volume').inputValue(), '35');
  assert.equal(await a.locator('#sound-music-volume').inputValue(), '25');
  await openPanel(a, 'inspector');
  await a.locator('#sound-volume').press('ArrowRight');
  await a.waitForFunction(() => window.kineticAudioProbe.contexts.some((context) => context.state === 'running'));
  await soundLevel(a, 'sound-music-volume', 0);
  await openPanel(b, 'inspector');
  await b.locator('#sound').scrollIntoViewIfNeeded();
  await b.locator('#sound').tap();
  const slider = b.locator('#sound-volume');
  await slider.scrollIntoViewIfNeeded();
  const box = await slider.boundingBox();
  assert.ok(box);
  await slider.tap({ position: { x: box.width * 0.65, y: box.height / 2 } });
  assert.ok(Number(await slider.inputValue()) >= 60 && Number(await slider.inputValue()) <= 70);
  await soundLevel(b, 'sound-effects-volume', 45);
  await audioShot(b, 'kinetic-audio-mobile');
  await b.locator('#sound').tap();
  assert.equal(await b.locator('#sound').getAttribute('aria-pressed'), 'false');
}
