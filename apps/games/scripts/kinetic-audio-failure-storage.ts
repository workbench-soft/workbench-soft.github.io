import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { soundLevel } from './kinetic-audio-support.ts';
import { audioAxe, audioEvidence } from './kinetic-audio-accessibility-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';

export async function audioStorageFailure(page: Page) {
  await soundLevel(page, 'sound-music-volume', 35);
  await page.waitForFunction(() => document.getElementById('sound-save-status')?.dataset.saved === 'false');
  assert.match(await page.locator('#sound-save-status').innerText(), /apply for this session/);
  assert.equal(await page.locator('#sound-music-volume').inputValue(), '35');
  await page.locator('#sound-save-status').scrollIntoViewIfNeeded();
  await audioAxe(page);
  await audioEvidence(page, 'kinetic-audio-session-only');
  await page.evaluate(() => {
    window.kineticAudioFailure.writesDenied = false;
  });
  await soundLevel(page, 'sound-volume', 55);
  if ((await page.evaluate(() => localStorage.getItem('kinetic-music-volume'))) !== '35')
    assert.equal(
      await page.locator('#sound-save-status').getAttribute('data-saved'),
      'false',
      'A different successful write cannot hide unsaved music',
    );
  await soundLevel(page, 'sound-music-volume', 40);
  await page.waitForFunction(() => document.getElementById('sound-save-status')?.dataset.saved === 'true');
  await page.reload();
  await connected(page);
  assert.equal(await page.locator('#sound-volume').inputValue(), '55');
  assert.equal(await page.locator('#sound-music-volume').inputValue(), '40');
}
