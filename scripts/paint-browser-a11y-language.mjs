import assert from 'node:assert/strict';

const phone = { width: 390, height: 844 };

// A06: the palette speaks the browser language and says so, on a page that stays English.
export async function verifyPaletteLanguage(browser, url) {
  for (const [locale, lang, clone, viewport] of [
    ['ru-RU', 'ru', /^Штамп: /, { width: 1280, height: 900 }],
    ['de-DE', 'de', /^Kopierstempel: /, { width: 1280, height: 900 }],
    ['ja-JP', 'ja', /^コピースタンプ：/, phone],
    ['pt-BR', 'en', /^Clone stamp: /, phone],
  ]) {
    const page = await browser.newPage({ locale, viewport });
    try {
      await page.goto(url);
      const tools = page.locator('.tools[data-paint-react]');
      await tools.waitFor();
      assert.equal(await tools.getAttribute('lang'), lang, 'The palette tells its language');
      const stamp = tools.locator('[data-tool="clone"]');
      assert.match(await stamp.getAttribute('aria-description'), clone, 'Clone stamp keeps its translated hint');
      const label = await stamp.locator('span').innerText();
      const key = await stamp.getAttribute('aria-keyshortcuts');
      assert.equal(await stamp.getAttribute('aria-label'), `${label} ${key}`);
      assert.match(await stamp.getAttribute('title'), clone);
      // Wider letters stand in for the fonts of another system (WCAG 1.4.12).
      await page.addStyleTag({ content: '.tools span { letter-spacing: 0.12em !important }' });
      const gaps = await tools.locator('button').evaluateAll((buttons) =>
        buttons.flatMap((button) => {
          const label = button.querySelector('span').textContent;
          const named = button.ariaLabel.toLowerCase().includes(label.toLowerCase());
          return named && button.scrollWidth <= button.clientWidth ? [] : [label];
        }),
      );
      assert.deepEqual(gaps, [], `${locale}: each label is in the name and fits its button`);
      const sections = await page
        .locator('section:has(> #liquify, > #tiltShift, > #colorCorrection)')
        .evaluateAll((found) => found.map((section) => section.lang));
      assert.deepEqual(sections, [lang, lang, lang], 'Each localized section tells its language');
    } finally {
      await page.close();
    }
  }
}
