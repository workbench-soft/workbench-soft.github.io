import { verifyExposure } from './paint-browser-exposure.mjs';
import { verifyExposureRange } from './paint-browser-exposure-range.mjs';
import { verifyHealingAligned } from './paint-browser-healing-aligned.mjs';
import { verifySmoothing } from './paint-browser-smoothing.mjs';

// R04 and R05 pixel, history and selection acceptance on the compiled editor.
export async function verifyRetouchTools(browser, url) {
  await verifySmoothing(browser, url);
  await verifyExposure(browser, url);
  await verifyExposureRange(browser, url);
  await verifyHealingAligned(browser, url);
}
