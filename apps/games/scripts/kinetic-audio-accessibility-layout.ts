import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import {
  audioAxe,
  audioEvidence,
  audioFocus,
  audioKeyboardEntry,
  audioStatus,
  tabToAudio,
} from './kinetic-audio-accessibility-support.ts';

export async function audioAdaptiveLayout(page: Page) {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const transition = await page
    .locator('#inspector-panel')
    .evaluate((node) => getComputedStyle(node).transitionDuration);
  assert.equal(transition, '0s', 'The compact inspector respects reduced motion');
  await audioKeyboardEntry(page);
  const spacing = await page.addStyleTag({
    content: `
    .sound-settings { font-size: 200% !important; }
    .sound-settings :is(button, label, output, legend, p) { font-size: 1em !important; }
    .sound-settings * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
    .sound-settings p { margin-block-end: 2em !important; }
  `,
  });
  for (const id of ['sound', 'sound-volume', 'sound-effects-volume', 'sound-music-volume', 'sound-preview']) {
    await tabToAudio(page, id);
    await audioFocus(page, id);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const css = await page.locator('#' + id).evaluate((node) => {
      const style = getComputedStyle(node);
      return { motion: style.transitionDuration, animation: style.animationName };
    });
    assert.equal(css.motion, '0s', id + ' respects reduced motion');
    assert.equal(css.animation, 'none');
  }
  await audioAxe(page);
  await audioEvidence(page, 'kinetic-audio-reflow-text-320');
  await spacing.evaluate((node) => node.parentNode?.removeChild(node));
  await page.setViewportSize({ width: 390, height: 360 });
  await audioKeyboardEntry(page);
  await tabToAudio(page, 'close-inspector', true);
  await audioFocus(page, 'close-inspector');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'toggle-inspector');
  await audioKeyboardEntry(page);
  for (const id of ['sound', 'sound-volume', 'sound-effects-volume', 'sound-music-volume', 'sound-preview']) {
    await tabToAudio(page, id);
    await audioFocus(page, id);
  }
  await audioEvidence(page, 'kinetic-audio-short-height');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ forcedColors: 'active' });
  await audioKeyboardEntry(page);
  for (const id of ['sound', 'sound-volume', 'sound-effects-volume', 'sound-music-volume', 'sound-preview']) {
    await tabToAudio(page, id);
    await audioFocus(page, id);
    if (id === 'sound') {
      await page.keyboard.press('Enter');
      await audioStatus(page, 'off');
      await audioAxe(page);
      await page.keyboard.press('Enter');
      await audioStatus(page, 'ready');
    }
    await audioAxe(page);
  }
  assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), true);
  await audioAxe(page);
  await audioEvidence(page, 'kinetic-audio-forced-colors');
}
