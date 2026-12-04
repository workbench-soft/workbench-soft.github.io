import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';

export async function audioStatus(page: Page, status: string) {
  await page.waitForFunction((value) => document.getElementById('sound-status')?.dataset.soundStatus === value, status);
}

export async function tabToAudio(page: Page, id: string, reverse = false) {
  for (let count = 0; count < 320; count++) {
    if (await page.evaluate((target) => document.activeElement?.id === target, id)) return;
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
  }
  assert.fail('Keyboard could not reach ' + id);
}

export async function audioFocus(page: Page, id: string) {
  const control = page.locator('#' + id);
  const style = await control.evaluate((node) => {
    const css = getComputedStyle(node),
      box = node.getBoundingClientRect();
    return {
      focused: document.activeElement === node,
      visible: node.matches(':focus-visible'),
      outline: css.outlineStyle,
      width: parseFloat(css.outlineWidth),
      target: [box.width, box.height],
      ring: parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset),
      clearance: node.matches('input[type="range"]')
        ? [
            box.top - (node.previousElementSibling?.getBoundingClientRect().bottom ?? box.top),
            (node.nextElementSibling?.getBoundingClientRect().top ?? box.bottom) - box.bottom,
          ]
        : [],
    };
  });
  assert.equal(style.focused, true, id + ' keeps keyboard focus');
  assert.equal(style.visible, true, id + ' has keyboard focus styling');
  assert.notEqual(style.outline, 'none');
  assert.ok(style.width >= 2 && style.target.every((value) => value >= 44), id + ' has a visible ring and 44px target');
  assert.ok(
    style.clearance.every((gap) => gap >= style.ring + 1),
    id + ' focus ring clears its label and help',
  );
  await visibleControl(page, control);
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
  if (!(await page.locator('#toggle-inspector').isVisible()) && (await page.locator('#close-inspector').isVisible())) {
    await tabToAudio(page, 'close-inspector');
    await page.keyboard.press('Enter');
  }
  await tabToAudio(page, 'toggle-inspector');
  if ((await page.locator('#toggle-inspector').getAttribute('aria-expanded')) === 'true')
    await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'true');
  await tabToAudio(page, 'sound');
  await audioFocus(page, 'sound');
}
