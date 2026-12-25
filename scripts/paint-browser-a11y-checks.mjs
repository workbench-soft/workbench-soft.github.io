import { verifyCanvasKeys } from './paint-browser-a11y-canvas-keys.mjs';
import { verifyCanvasRing, verifyFieldContrast } from './paint-browser-a11y-contrast.mjs';
import { verifyDialogFocus, verifyKeptFocus } from './paint-browser-a11y-focus.mjs';
import { verifyForcedColors } from './paint-browser-a11y-forced-colors.mjs';
import { verifyPaletteLanguage } from './paint-browser-a11y-language.mjs';
import { verifyNames } from './paint-browser-a11y-names.mjs';
import { verifyReflow } from './paint-browser-a11y-reflow.mjs';
import { verifyDialogLanguage } from './paint-browser-dialog-language.mjs';
import { verifyRoomLanguage } from './paint-browser-room-language.mjs';
import { verifyPanelLanguage } from './paint-browser-panel-language.mjs';
import { verifySpokenResults } from './paint-browser-a11y-results.mjs';
import { verifyTouchTargets } from './paint-browser-a11y-touch.mjs';

// P21: each check opens its own page. Results are browser emulation, not a device or a screen reader.
export async function verifyPaintAccessibility(browser, url) {
  await verifyReflow(browser, url);
  await verifyFieldContrast(browser, url);
  await verifyCanvasRing(browser, url);
  await verifyForcedColors(browser, url);
  await verifyTouchTargets(browser, url);
  await verifyNames(browser, url);
  // The React editor owns the dialogs and the buttons.
  if (process.env.PAINT_BROWSER_DIST === '1') {
    await verifyPaletteLanguage(browser, url);
    await verifyDialogFocus(browser, url);
    await verifyKeptFocus(browser, url);
    await verifyCanvasKeys(browser, url);
    await verifySpokenResults(browser, url);
    await verifyPanelLanguage(browser, url);
    await verifyDialogLanguage(browser, url);
    await verifyRoomLanguage(browser);
  }
}
