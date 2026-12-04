import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { audioSnapshot, audioVoices } from './kinetic-audio-support.ts';
import {
  audioAxe,
  audioFocus,
  audioKeyboardEntry,
  audioStatus,
  tabToAudio,
} from './kinetic-audio-accessibility-support.ts';

export async function audioKeyboard(page: Page) {
  await audioKeyboardEntry(page);
  await audioStatus(page, 'off');
  await audioAxe(page);
  await page.keyboard.press('Space');
  await audioStatus(page, 'ready');
  await audioFocus(page, 'sound');
  assert.equal(await page.getByRole('button', { name: 'Sound', exact: true }).getAttribute('aria-pressed'), 'true');
  for (const id of ['sound-volume', 'sound-effects-volume', 'sound-music-volume']) {
    await page.keyboard.press('Tab');
    await audioFocus(page, id);
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#' + id).inputValue(), '0');
    assert.equal(await page.locator('#' + id).getAttribute('aria-valuetext'), '0%, muted');
    await audioFocus(page, id);
    if (id === 'sound-volume') {
      assert.match(await page.locator('#sound-status').innerText(), /Master volume is at 0%/);
      assert.equal(await page.locator('#sound-preview').isDisabled(), true);
    }
    if (id === 'sound-effects-volume') {
      assert.match(await page.locator('#sound-status').innerText(), /Effects and music are muted/);
      assert.equal(await page.locator('#sound-preview').isDisabled(), true);
    }
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#' + id).inputValue(), '95');
    assert.equal(await page.locator('#' + id).getAttribute('aria-valuetext'), '95%');
    await audioFocus(page, id);
  }
  await page.keyboard.press('Shift+Tab');
  await audioFocus(page, 'sound-effects-volume');
  await page.keyboard.press('Shift+Tab');
  await audioFocus(page, 'sound-volume');
  await page.keyboard.press('Shift+Tab');
  await audioFocus(page, 'sound');
  await page.keyboard.press('Enter');
  await audioStatus(page, 'off');
  await audioFocus(page, 'sound');
  await page.keyboard.press('Enter');
  await audioStatus(page, 'ready');
  await tabToAudio(page, 'sound-preview');
  await audioFocus(page, 'sound-preview');
  const before = (await audioSnapshot(page)).started;
  await page.keyboard.press('Enter');
  await page.waitForFunction((count) => window.kineticAudioProbe.started > count, before);
  await audioVoices(page, 0);
  await audioFocus(page, 'sound-preview');
  assert.equal((await audioSnapshot(page)).connected, 0, 'Preview releases its native source nodes');
  const tree = await page.locator('#sound-panel').ariaSnapshot();
  for (const name of ['Master volume', 'Effects volume', 'Music volume', 'Preview sound'])
    assert.ok(tree.includes(name));
  for (const id of ['sound-status', 'sound-save-status']) {
    assert.ok((await page.getByRole('status').evaluateAll((nodes) => nodes.map((node) => node.id))).includes(id));
    assert.equal(await page.locator('#' + id).getAttribute('aria-live'), 'polite');
    assert.equal(await page.locator('#' + id).getAttribute('aria-atomic'), 'true');
  }
  await audioAxe(page);
}
