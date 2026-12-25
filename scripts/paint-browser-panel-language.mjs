import assert from 'node:assert/strict';

const expected = {
  'ru-RU': { lang: 'ru', tool: 'Кисть', all: 'Выделить всё', selected: 'Выделение: 960 × 600 px', script: /[а-яё]/i },
  'ja-JP': {
    lang: 'ja',
    tool: 'ブラシ',
    all: 'すべて選択',
    selected: '選択範囲：960 × 600 px',
    script: /[ぁ-んァ-ヶ一-龯]/,
  },
};

async function openPanel(browser, url, locale, blocked) {
  const page = await browser.newPage({ locale, viewport: { width: 1280, height: 900 } });
  if (blocked) await page.route(/_astro\/[a-z]{2}\.[^/]+\.js/, (route) => route.abort());
  await page.goto(url);
  await page.locator('aside[data-paint-react]').waitFor();
  return page;
}

// Each visible text of the panel, without the names a person gives a layer, a font or a size.
function panelTexts(aside) {
  const nodes = document.createTreeWalker(aside, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (nodes.nextNode()) {
    const { parentElement: parent, data } = nodes.currentNode;
    if (parent.closest('.layer-row, output, datalist, script, [hidden]') || !/\p{L}{2}/u.test(data)) continue;
    texts.push(data.trim());
  }
  return texts;
}

// U01: the panel, its guides and the status bar follow the browser. A failed download leaves English.
export async function verifyPanelLanguage(browser, url) {
  for (const [locale, copy] of Object.entries(expected)) {
    const page = await openPanel(browser, url, locale);
    try {
      const aside = page.locator('aside[data-paint-react]');
      assert.equal(await aside.getAttribute('lang'), copy.lang);
      assert.equal(await page.locator('#toolName').textContent(), copy.tool);
      for (const tool of ['brush', 'text', 'smart', 'inpaint', 'clone', 'transform', 'healing', 'rectSelect']) {
        await page.locator(`[data-tool="${tool}"]`).click();
        const foreign = (await aside.evaluate(panelTexts)).filter((text) => !copy.script.test(text));
        assert.deepEqual(foreign, [], `${locale}, ${tool}: the panel has no English left`);
        assert.match(await page.locator('#status').textContent(), copy.script, `${tool}: the status is translated`);
        const wide = await aside.evaluate((node) => node.scrollWidth - node.clientWidth);
        assert.ok(wide <= 1, `${locale}, ${tool}: the panel is ${wide}px too wide`);
      }
      await page.locator('#all').click();
      assert.equal(await page.locator('#all').textContent(), copy.all);
      await page.locator('#status', { hasText: copy.selected }).waitFor();
    } finally {
      await page.close();
    }
  }
  const page = await openPanel(browser, url, 'ru-RU', true);
  try {
    assert.equal(await page.locator('aside[data-paint-react]').getAttribute('lang'), 'en');
    assert.equal(await page.locator('#toolName').textContent(), 'Brush');
  } finally {
    await page.close();
  }
}
