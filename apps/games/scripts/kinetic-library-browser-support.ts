import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Locator, Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';

export async function libraryTarget(page: Page, control: Locator) {
  await control.scrollIntoViewIfNeeded();
  await visibleControl(page, control);
  const box = await control.boundingBox();
  assert.ok(box && box.width >= 44 && box.height >= 44, 'Library control has a 44px native hit target: ' + control);
}

export async function libraryShot(page: Page, name: string) {
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.waitForTimeout(350);
  await page.screenshot({ path: directory + '/w07-library-' + name + '.png' });
}

export async function librarySelected(page: Page, kind: string) {
  assert.equal(await page.locator('[data-kind="' + kind + '"]').getAttribute('aria-pressed'), 'true');
}

export async function libraryUniformTiles(page: Page) {
  const tiles = await page.locator('.parts > .part-tile:visible').evaluateAll((nodes) =>
    nodes.map((node) => ({
      tile: node.getBoundingClientRect().height,
      button: node.querySelector('.part')?.getBoundingClientRect().height ?? 0,
      expanded: !!node.querySelector('details[open]'),
    })),
  );
  assert.ok(tiles.length > 1, 'Uniform layout requires multiple visible parts');
  const buttons = tiles.map((tile) => tile.button);
  assert.ok(Math.min(...buttons) > 0);
  assert.ok(Math.max(...buttons) - Math.min(...buttons) <= 0.5, 'Part buttons have equal heights across rows');
  if (!tiles.some((tile) => tile.expanded)) {
    const heights = tiles.map((tile) => tile.tile);
    assert.ok(Math.max(...heights) - Math.min(...heights) <= 0.5, 'Collapsed tiles have equal heights');
  }
}
