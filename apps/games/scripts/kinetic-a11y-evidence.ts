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
  const session = await page.context().newCDPSession(page);
  try {
    // No CSS-pixel clip: native tab zoom must capture the entire visible compositor surface.
    const result = await session.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const png = Buffer.from(result.data, 'base64');
    await writeFile(join(accessibilityDirectory, name + '.png'), png);
    const viewport = await viewportEvidence(page);
    const width = png.readUInt32BE(16),
      height = png.readUInt32BE(20);
    accessibilityObservations.push({ check: 'visible-screenshot', name, width, height, viewport });
    assert.ok(
      Math.abs(width - viewport.innerWidth * viewport.devicePixelRatio) <= 4,
      'The screenshot is not cropped at native zoom',
    );
  } finally {
    await session.detach();
  }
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
