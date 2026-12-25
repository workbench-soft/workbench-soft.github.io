// Differences of the test driver, not of the editor. Each one is needed to send the same input.

const nextFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

// Firefox has no phone emulation. With touch on, its driver also stops sending pointer
// events for the mouse, so a desktop page gets a mouse only and a phone page gets touch only.
function firefoxOptions({ isMobile = false, ...options } = {}) {
  return { ...options, hasTouch: isMobile };
}

// Firefox and WebKit scroll to the focused control in the frame after the Tab key. Chromium does it at once.
// WebKit shows a dialog up to 50 ms before the dialog listens for Escape, faster than a person presses it.
function settleKeys(page) {
  const press = page.keyboard.press.bind(page.keyboard);
  page.keyboard.press = async (key, options) => {
    if (key === 'Escape') await page.waitForTimeout(50);
    await press(key, options);
    if (/(^|\+)Tab$/.test(key)) await page.evaluate(nextFrames);
  };
  return page;
}

// WebKit reports a picture that a reload stops as an error of the page. Its address is a blob URL.
const stoppedPicture = /[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12} due to access control checks\.$/;

function ignoreStoppedPictures(page) {
  const on = page.on.bind(page);
  page.on = (event, listener) =>
    on(event, event === 'pageerror' ? (error) => stoppedPicture.test(error.message) || listener(error) : listener);
  return page;
}

// browser.newPage opens its own context, so this covers it too.
export function adaptBrowser(browser, engine) {
  if (!['firefox', 'webkit'].includes(engine)) return browser;
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (settings) => {
    const context = await newContext(engine === 'firefox' ? firefoxOptions(settings) : settings);
    const newPage = context.newPage.bind(context);
    context.newPage = async () => ignoreStoppedPictures(settleKeys(await newPage()));
    return context;
  };
  return browser;
}

export const launchOptions = {
  // The graphics card rounds a translucent color by 1 or 2 levels. The other runs draw without it too.
  msedge: { channel: 'msedge', args: ['--disable-gpu'] },
  // The driver turns color management off. Firefox ships with it on for pictures that have a profile.
  firefox: { firefoxUserPrefs: { 'gfx.color_management.mode': 2, 'gfx.color_management.force_srgb': true } },
};
