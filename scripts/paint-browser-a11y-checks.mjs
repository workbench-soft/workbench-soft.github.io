import { verifyReflow } from './paint-browser-a11y-reflow.mjs';

// P21: each check opens its own page. Results are browser emulation, not a device or a screen reader.
export async function verifyPaintAccessibility(browser, url) {
  await verifyReflow(browser, url);
}
