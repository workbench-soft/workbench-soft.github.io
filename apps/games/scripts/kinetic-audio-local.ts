import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localCheckpoint, localReady, locallySaved } from './kinetic-offline-project-support.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';
import { audioShot, audioSnapshot, audioVisibility, audioVoices, soundLevel } from './kinetic-audio-support.ts';
import { copyAudioProject, pauseAudioProject, runAudioProject } from './kinetic-audio-local-support.ts';
import { audioOfflineProof } from './kinetic-audio-offline-proof.ts';

export async function localAudioSmoke(page: Page) {
  const sockets: string[] = [];
  const observe = (socket: { url: () => string }) => sockets.push(socket.url());
  page.on('websocket', observe);
  try {
    await copyAudioProject(page);
    await runAudioProject(page);
    await soundLevel(page, 'sound-effects-volume', 0);
    await audioVoices(page, 0);
    await soundLevel(page, 'sound-music-volume', 40);
    await audioVoices(page, 1, 2);
    await soundLevel(page, 'sound-music-volume', 0);
    await audioVoices(page, 0);
    await soundLevel(page, 'sound-effects-volume', 35);
    await audioVoices(page, 4);
    await pauseAudioProject(page);
    const saved = await localCheckpoint(page);
    assert.ok(saved.tick > 0, 'Local audio accompanies actual simulation ticks');
    await runAudioProject(page);
    await audioVisibility(page, true);
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await audioVoices(page, 0);
    await audioVisibility(page, false);
    await locallySaved(page);
    await audioVoices(page, 0);
    const checkpoint = await localCheckpoint(page);
    const address = page.url();
    await page.context().setOffline(true);
    const proveOffline = audioOfflineProof(page.context());
    await page.reload();
    await localReady(page);
    assert.equal(page.url(), address);
    assert.equal(await page.locator('#mode').textContent(), 'PAUSED');
    assert.deepEqual(await localCheckpoint(page), checkpoint);
    assert.equal((await audioSnapshot(page)).contexts, 0, 'Offline restore does not start sound without a gesture');
    await runAudioProject(page);
    await page.waitForTimeout(200);
    await pauseAudioProject(page);
    assert.ok((await localCheckpoint(page)).tick > checkpoint.tick, 'Offline resume advances real physics');
    await runAudioProject(page);
    await closePanels(page);
    await page.locator('#reset').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await locallySaved(page);
    await audioVoices(page, 0);
    const resources = await audioSnapshot(page);
    assert.equal(resources.contexts, 1);
    assert.equal(resources.connected, 0, 'Local reset disconnects every oscillator');
    assert.ok(resources.peak <= 14);
    assert.deepEqual(sockets, [], 'Local audio and offline recovery open no room sockets');
    await audioShot(page, 'kinetic-audio-local-' + page.viewportSize()!.width);
    return { ...resources, offline: proveOffline() };
  } finally {
    await page.context().setOffline(false);
    page.off('websocket', observe);
  }
}
