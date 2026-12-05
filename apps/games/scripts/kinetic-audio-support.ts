import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { openPanel, visibleControl } from './kinetic-panel-smoke-support.ts';
import type { AudioProbe } from './kinetic-audio-probe.ts';

export const audioSnapshot = (page: Page) =>
  page.evaluate(() => {
    const probe: AudioProbe = window.kineticAudioProbe;
    return {
      contexts: probe.contexts.length,
      states: probe.contexts.map((context) => context.state),
      active: probe.sources.filter((source) => source.active).length,
      connected: probe.sources.filter((source) => source.connected).length,
      started: probe.started,
      peak: probe.peak,
      suspended: probe.suspended,
      closed: probe.closed,
    };
  });

export async function audioVoices(page: Page, minimum: number, maximum = minimum) {
  try {
    await page.waitForFunction(
      (bounds) => {
        const count = window.kineticAudioProbe.sources.filter((source) => source.active).length;
        return count >= bounds.minimum && count <= bounds.maximum;
      },
      { minimum, maximum },
    );
  } catch (error) {
    console.error(
      'Audio voice diagnostic',
      await audioSnapshot(page),
      await page.evaluate(() => ({
        visibility: document.visibilityState,
        phase: document.getElementById('mode')?.textContent,
        status: document.getElementById('sound-status')?.textContent,
      })),
    );
    throw error;
  }
}

export async function soundLevel(page: Page, id: string, level: number) {
  await openPanel(page, 'inspector');
  const slider = page.locator('#' + id);
  await slider.scrollIntoViewIfNeeded();
  await slider.focus();
  await slider.press('Home');
  for (let value = 0; value < level; value += 5) await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), String(level), 'Native keyboard changes ' + id);
}

export async function audioVisibility(page: Page, hidden: boolean) {
  await page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => (value ? 'hidden' : 'visible'),
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

export async function audioShot(page: Page, name: string) {
  await openPanel(page, 'inspector');
  const panel = page.locator('#sound-panel');
  await panel.scrollIntoViewIfNeeded();
  for (const id of ['sound', 'sound-volume', 'sound-effects-volume', 'sound-music-volume']) {
    await page.locator('#' + id).scrollIntoViewIfNeeded();
    await visibleControl(page, page.locator('#' + id));
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'Audio controls do not create horizontal page overflow');
  const folder = process.env.KINETIC_AUDIO_SCREENSHOTS ?? process.env.KINETIC_SCREENSHOT_DIR;
  if (folder) {
    await mkdir(folder, { recursive: true });
    await page.screenshot({ path: join(folder, name + '.png') });
  }
}
