import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
import { audioFocus } from './kinetic-audio-accessibility-focus.ts';
import { captureAudioKeyboardFailure } from './kinetic-audio-accessibility-diagnostics.ts';
export { audioFocus };

export async function audioStatus(page: Page, status: string) {
  await page.waitForFunction((value) => document.getElementById('sound-status')?.dataset.soundStatus === value, status);
}

export async function tabToAudio(page: Page, id: string, reverse = false) {
  const trace: string[] = [];
  for (let count = 0; count < 320; count++) {
    const active = await page.evaluate(() => {
      const node = document.activeElement;
      return {
        id: node?.id,
        label:
          node?.id || node?.tagName + ': ' + (node?.getAttribute('aria-label') ?? node?.textContent?.slice(0, 100)),
      };
    });
    if (active.id === id) return;
    trace.push(active.label);
    if (trace.length > 40) trace.shift();
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
  }
  await captureAudioKeyboardFailure(page, id, trace);
  assert.fail('Keyboard could not reach ' + id);
}

export async function audioAxe(page: Page) {
  // The sound panel has no frames. Direct axe.run keeps all rules in this page
  // without an aggregation tab changing visibility while native audio is active.
  assert.equal(await page.locator('#sound-panel iframe').count(), 0);
  const result = await new AxeBuilder({ page })
    .include('#sound-panel')
    .setLegacyMode()
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  assert.deepEqual(
    result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    [],
  );
}

export async function audioEvidence(page: Page, name: string) {
  const folder = process.env.KINETIC_AUDIO_SCREENSHOTS ?? process.env.KINETIC_SCREENSHOT_DIR;
  if (folder) {
    await mkdir(folder, { recursive: true });
    await page.screenshot({ path: join(folder, name + '.png') });
  }
}

export async function audioKeyboardEntry(page: Page) {
  if (await page.locator('#close-library').isVisible()) {
    await tabToAudio(page, 'close-library');
    await page.keyboard.press('Enter');
  }
  const compact = (await page.locator('.studio-layout').getAttribute('data-layout')) === 'compact';
  const expanded = (await page.locator('#toggle-inspector').getAttribute('aria-expanded')) === 'true';
  if (compact && expanded && (await page.locator('#close-inspector').isVisible())) {
    const insidePanel = await page.evaluate(() => !!document.activeElement?.closest('.editor-panel, #panel-controls'));
    if (!insidePanel) await tabToAudio(page, 'close-inspector', true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'toggle-inspector');
  }
  await tabToAudio(page, 'toggle-inspector');
  if ((await page.locator('#toggle-inspector').getAttribute('aria-expanded')) === 'true')
    await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'true');
  await tabToAudio(page, 'sound');
  await audioFocus(page, 'sound');
}
