import assert from 'node:assert/strict';
import type { Page, Worker } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { accessibilityFixture } from './kinetic-a11y-fixture.ts';
import { nativeBrowserState } from './kinetic-a11y-native.ts';
import { nativeZoom } from './kinetic-a11y-zoom.ts';
import { accessibleEditor } from './kinetic-a11y-editor.ts';
import { viewportEvidence, accessibilityObservations } from './kinetic-a11y-evidence.ts';
import { nativeReflowTools } from './kinetic-a11y-tools.ts';

export const ordinaryMedia = {
  colorScheme: 'dark',
  forcedColors: 'none',
  contrast: 'no-preference',
  reducedMotion: 'no-preference',
} as const;
export const accessibilityCases = [
  { name: 'native-100', zoom: 1, media: {} },
  { name: 'light-100', zoom: 1, media: { colorScheme: 'light' } },
  { name: 'native-200', zoom: 2, media: {} },
  { name: 'native-400', zoom: 4, media: {} },
  { name: 'forced-colors-light', zoom: 2, media: { forcedColors: 'active', colorScheme: 'light', contrast: 'more' } },
  { name: 'forced-colors-dark', zoom: 2, media: { forcedColors: 'active', colorScheme: 'dark', contrast: 'more' } },
  { name: 'increased-contrast', zoom: 2, media: { contrast: 'more' } },
  { name: 'reduced-motion', zoom: 2, media: { reducedMotion: 'reduce' } },
] as const;

export async function accessibilityCase(
  page: Page,
  worker: Worker,
  watch: HistoryWatch,
  origin: string,
  entry: (typeof accessibilityCases)[number],
) {
  await nativeBrowserState(worker, { zoom: 1, normalWindow: true });
  await page.emulateMedia(ordinaryMedia);
  const ids = await accessibilityFixture(page, watch, origin);
  const media = { ...ordinaryMedia, ...entry.media };
  await page.emulateMedia(media);
  await nativeZoom(page, worker, watch, entry.zoom, entry.name);
  const viewport = await viewportEvidence(page);
  assert.equal(viewport.forcedColors, media.forcedColors === 'active');
  assert.equal(viewport.moreContrast, media.contrast === 'more');
  assert.equal(viewport.reducedMotion, media.reducedMotion === 'reduce');
  if (entry.zoom === 4) await nativeReflowTools(page, watch);
  await accessibleEditor(page, watch, ids, entry.name);
  if (media.reducedMotion === 'reduce') {
    const styles = await page.locator('.editor-panel, #duplicate, [data-kind="ball"]').evaluateAll((nodes) =>
      nodes.map((node) => ({
        transition: getComputedStyle(node).transitionDuration,
        animation: getComputedStyle(node).animationName,
      })),
    );
    for (const style of styles) assert.deepEqual(style, { transition: '0s', animation: 'none' });
    accessibilityObservations.push({ check: 'reduced-motion-editor-transitions', styles });
  }
}
