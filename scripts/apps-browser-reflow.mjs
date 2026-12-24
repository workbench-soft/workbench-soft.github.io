import assert from 'node:assert/strict';

// One page of each type, in the languages with the longest words.
const pages = [
  '/',
  '/ru/',
  '/de/',
  '/runners/',
  '/ru/runners/',
  '/apps/',
  '/ru/apps/',
  '/apps/songcatcher/',
  '/tools/',
  '/docs/',
  '/docs/lumiere/',
  '/about/',
  '/testers/',
  '/privacy-policy/',
  '/privacy.html',
  '/skyaltar/astrology/',
];

/** At 320 px no page scrolls sideways, and the language button stays on the screen. */
export async function checkReflow(browser, origin) {
  const page = await browser.newPage({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' });
  // The home page asks the live services for their state, and a test keeps away from them.
  await page.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
  const failures = [];
  for (const path of pages) {
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 200, `${path} opens`);
    for (const size of ['100%', '200%']) {
      const result = await page.evaluate(async (fontSize) => {
        document.documentElement.style.fontSize = fontSize;
        await document.fonts.ready;
        const width = document.documentElement.clientWidth;
        const language = document.querySelector('.nav .lang summary')?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - width,
          language: language ? Math.max(0, Math.round(language.right - width)) : 0,
        };
      }, size);
      if (result.overflow > 0 || result.language > 0) failures.push({ path, size, ...result });
    }
  }
  await page.close();
  assert.deepEqual(failures, [], 'Pages fit a 320 px screen at 100% and 200% text');
  return pages.length;
}
