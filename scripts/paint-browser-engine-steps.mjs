import { createRequire } from 'node:module';
import { join } from 'node:path';
import { adaptBrowser, launchOptions } from './paint-browser-engine-adapt.mjs';

export const engine = process.env.PAINT_BROWSER_ENGINE || 'chromium';
const devTools = 'the check sends touch or pen input through the Chromium DevTools protocol';

// A private WebKit window can't store a Blob, so the editor stores an ArrayBuffer there. Fixtures do the same.
export const storedPng = engine === 'webkit' ? 'arrayBuffer' : 'blob';
export const mousePointerId = engine === 'firefox' ? 0 : 1;

// A step that Firefox and WebKit can't run, with its reason. Edge is Chromium and runs each one.
const chromiumOnly = {
  verifyLiquifyPreviewDom: devTools,
  verifyLiquifyMountedPreview: devTools,
  verifyPenAndTouch: devTools,
  verifyTemporaryTouch: devTools,
  verifySharedTouch: devTools,
};

export async function launchEngine(options = {}) {
  const playwright = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
  const types = { chromium: 'chromium', msedge: 'chromium', firefox: 'firefox', webkit: 'webkit' };
  const type = playwright[types[engine]];
  if (!type) throw new Error('Unknown browser engine: ' + engine);
  const browser = await type.launch({ headless: true, ...launchOptions[engine], ...options });
  if (engine !== 'chromium') console.log(engine + ' is version ' + browser.version());
  return adaptBrowser(browser, engine);
}

const failures = [];
const skipped = [];

// Chromium stops at the first failure. Another engine runs on, so one run lists each failing step.
export async function step(check, ...args) {
  const reason = ['firefox', 'webkit'].includes(engine) ? chromiumOnly[check.name] : undefined;
  if (reason) {
    skipped.push(check.name);
    console.log(engine + ' skips ' + check.name + ': ' + reason);
    return;
  }
  const start = performance.now();
  try {
    await check(...args);
    if (engine !== 'chromium')
      console.log(engine + ' ' + check.name + ' ' + Math.round(performance.now() - start) + ' ms');
  } catch (error) {
    if (engine === 'chromium') throw error;
    failures.push(check.name);
    console.error(engine + ' FAILED ' + check.name + '\n' + (error.stack ?? error));
  }
}

export function finishSteps() {
  if (engine !== 'chromium') console.log(engine + ' skipped ' + skipped.length + ' steps: ' + skipped.join(', '));
  if (failures.length) throw new Error(engine + ' failed ' + failures.length + ' steps: ' + failures.join(', '));
}

// A Firefox page takes touch or a mouse, see firefoxOptions. A page that needs both gets the mouse.
export async function tapOrClick(page, x, y) {
  if (engine !== 'firefox') return page.touchscreen.tap(x, y);
  console.log('firefox clicks in place of a tap: its driver sends touch or mouse events, not both');
  await page.mouse.click(x, y);
}

// Firefox and WebKit cut a mouse position to whole pixels, see specs/paint-exact-raster.md.
export function readsPartPixels(comparison) {
  if (!['firefox', 'webkit'].includes(engine)) return true;
  console.log(engine + ' skips the comparison of ' + comparison + ': it cuts a mouse position to whole pixels');
  return false;
}
