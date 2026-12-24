// The Android web view enlarges every font by the text size of the phone, pixel sizes too.
// The styles read the factor, so a picture stays inside its fixed tile and the tiles get room for their words.
import { isNative } from './platform.ts';

const PROBE_PX = 100;

/** Sets `--text-scale` on the page, now and each time the person changes the text size of the phone. */
export function followTextScale(): void {
  if (!isNative()) return;
  const probe = document.createElement('span');
  probe.textContent = 'x';
  probe.setAttribute('aria-hidden', 'true');
  // Fixed at the top, so it adds no height to the page.
  probe.style.cssText = `position:fixed;top:0;left:0;visibility:hidden;font-size:${PROBE_PX}px`;
  document.body.append(probe);
  // The observer reports once at the start, then after each change of the text size.
  new ResizeObserver(() => {
    const scale = Number.parseFloat(getComputedStyle(probe).fontSize) / PROBE_PX;
    document.documentElement.style.setProperty('--text-scale', String(scale));
  }).observe(probe);
}
