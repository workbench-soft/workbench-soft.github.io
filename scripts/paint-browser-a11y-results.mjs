import assert from 'node:assert/strict';

const expected = {
  'en-US': {
    lang: 'en',
    selected: 'Selection: 960 × 600 px',
    cleared: 'Selection cleared.',
    deleted: 'Selected pixels deleted.',
    undone: 'Undone. Steps left: 0',
    redone: 'Redone. Steps left: 0',
    zoom: /^Zoom \d+%$/,
    layer: 'Layer moved to position 2 of 2',
  },
  'ru-RU': {
    lang: 'ru',
    selected: 'Выделение: 960 × 600 px',
    cleared: 'Выделение снято.',
    deleted: 'Выделенные пиксели удалены.',
    undone: 'Отменено. Осталось шагов: 0',
    redone: 'Повторено. Осталось шагов: 0',
    zoom: /^Масштаб \d+%$/,
    layer: 'Слой на месте 2 из 2',
  },
};

// A08: a live region holds the result of each command, in the browser language and marked with it.
export async function verifySpokenResults(browser, url) {
  for (const [locale, copy] of Object.entries(expected)) {
    const page = await browser.newPage({ locale, viewport: { width: 1280, height: 900 } });
    const says = async (scope, text) => {
      const region = page.locator(`${scope}[role="status"], ${scope} [role="status"].spoken`).filter({ hasText: text });
      await region.waitFor({ state: 'attached', timeout: 5000 });
      const lang = await region.evaluate((node) => (node.querySelector('[lang]') ?? node).lang);
      assert.equal(lang, copy.lang, `${text} tells its language`);
    };
    try {
      await page.goto(url);
      await page.locator('.tools[data-paint-react]').waitFor();
      await page.locator('#stage').focus();
      for (const [keys, text] of [
        ['Control+a', copy.selected],
        ['Control+d', copy.cleared],
        ['Control+a', copy.selected],
        ['Delete', copy.deleted],
        ['Control+z', copy.undone],
        ['Control+Shift+z', copy.redone],
      ]) {
        await page.keyboard.press(keys);
        await says('#status', text);
        if (text === copy.undone || text === copy.redone) {
          const result = page.locator('#statusResult');
          assert.equal(await page.locator('#status').getAttribute('aria-live'), 'off');
          assert.equal(await result.getAttribute('aria-live'), 'assertive');
          assert.equal(await result.getAttribute('lang'), copy.lang);
          assert.equal(await result.textContent(), text);
        }
      }
      await page.keyboard.press('Control+=');
      await says('.zoom-controls', copy.zoom);
      await page.locator('#layerAdd').click();
      await page.locator('#layerDown').click();
      await says('.layer-panel', copy.layer);
    } finally {
      await page.close();
    }
  }
}
