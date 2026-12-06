import { verifyCorrectionScopes, verifyCorrectionScopeFallback } from './paint-browser-correction-scopes.mjs';
import { verifyCorrectionPicker } from './paint-browser-correction-picker.mjs';
import { verifyLazyCorrectionRenderer } from './paint-browser-correction-lazy.mjs';
import { verifyColorCorrection } from './paint-browser-color-correction.mjs';
import { verifyCorrectionPreview } from './paint-browser-correction-preview.mjs';
import { verifySelectionColorCorrection } from './paint-browser-correction-selection.mjs';

export async function verifyCorrectionChecks(browser, url, axe) {
  await verifyLazyCorrectionRenderer(browser, url, axe);
  await verifyColorCorrection(browser, url, axe);
  await verifyCorrectionScopes(browser, url, axe);
  await verifyCorrectionScopeFallback(browser, url, axe);
  await verifyCorrectionPicker(browser, url, axe);
  await verifyCorrectionPreview(browser, url, axe);
  await verifySelectionColorCorrection(browser, url, axe);
}
