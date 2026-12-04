import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { Page } from 'playwright';
import { paint } from './kinetic-panel-smoke-support.ts';

export const accessibilityDirectory = process.env.KINETIC_A11Y_DIR ?? join(tmpdir(), 'kinetic-accessibility-evidence');
export const accessibilityObservations: Record<string, unknown>[] = [];

export async function saveAccessibilityEvidence(name: string, value: unknown) {
  assert.match(name, /^[a-z0-9-]+$/);
  await mkdir(accessibilityDirectory, { recursive: true });
  await writeFile(join(accessibilityDirectory, name + '.json'), JSON.stringify(value, null, 2) + '\n');
}

export async function accessibilityShot(page: Page, name: string) {
  assert.match(name, /^[a-z0-9-]+$/);
  await mkdir(accessibilityDirectory, { recursive: true });
  await paint(page);
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(accessibilityDirectory, name + '.png') });
}

export async function viewportEvidence(page: Page) {
  return page.evaluate(() => ({
    innerWidth,
    innerHeight,
    outerWidth,
    outerHeight,
    devicePixelRatio,
    documentWidth: document.documentElement.scrollWidth,
    viewport: visualViewport && {
      width: visualViewport.width,
      height: visualViewport.height,
      scale: visualViewport.scale,
    },
    layout: document.querySelector('.studio-layout')?.getAttribute('data-layout'),
    forcedColors: matchMedia('(forced-colors: active)').matches,
    moreContrast: matchMedia('(prefers-contrast: more)').matches,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  }));
}
