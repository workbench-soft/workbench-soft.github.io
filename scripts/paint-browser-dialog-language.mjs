import assert from 'node:assert/strict';

export const scripts = { 'ru-RU': /[а-яё]/i, 'ja-JP': /[぀-ヿ一-鿿]/ };
// Names of models, formats and keys stay as they are printed.
const names =
  /\d px$|WORKBENCH SOFT|Studio|^Paint$|^PNG$|Ctrl|Shift|Enter|Esc|Alt|Delete|^[A-Z]$|Real-ESRGAN|SeedVR2|megapixel|^\w+ (artwork|drawing)$|^(owner|editor|viewer)-\w+$|KiB/;

function visibleTexts(root) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (nodes.nextNode()) {
    const { parentElement: parent, data } = nodes.currentNode;
    if (!parent.closest('script, textarea, [hidden]') && /\p{L}{2}/u.test(data)) texts.push(data.trim());
  }
  const labels = [root, ...root.querySelectorAll('[aria-label], [title], [placeholder]')]
    .filter((node) => !node.closest('[hidden]'))
    .flatMap((node) => ['aria-label', 'title', 'placeholder'].map((name) => node.getAttribute(name)));
  return [...texts, ...labels.filter((label) => label && /\p{L}{2}/u.test(label))];
}

export async function assertTranslated(page, selector, script, name) {
  const root = page.locator(selector);
  const foreign = (await root.evaluate(visibleTexts)).filter((text) => !script.test(text) && !names.test(text));
  assert.deepEqual(foreign, [], `${name}: no English left`);
  const wide = await root.evaluate((node) => node.scrollWidth - node.clientWidth);
  assert.ok(wide <= 1, `${name}: ${wide}px too wide`);
}

const dialogs = {
  new: '#new',
  export: '#save',
  recent: '#recentFiles',
  upscale: '#upscale',
  inpaint: '#aiFillSelection',
};

// U02: the header, the status bar, the dialogs and the list of shortcuts follow the browser.
export async function verifyDialogLanguage(browser, url) {
  for (const [locale, script] of Object.entries(scripts)) {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ locale, viewport: { width, height: 900 } });
      try {
        await page.goto(url);
        await page.locator('footer[data-paint-react]').waitFor();
        for (const part of ['.commands:has(#new)', '.commands.history', 'footer', '#viewport'])
          await assertTranslated(page, part, script, `${locale}, ${width}, ${part}`);
        await page.locator('#shortcutHelpButton').click();
        await page.locator('#shortcutHelpList dt').first().waitFor();
        await assertTranslated(page, '#shortcutHelpPanel', script, `${locale}, ${width}, shortcuts`);
        await page.keyboard.press('Escape');
        await page.locator('#all').click();
        for (const [name, button] of Object.entries(dialogs)) {
          if (name === 'inpaint') await page.locator('[data-tool="inpaint"]').click();
          await page.locator(button).click();
          const dialog = page.locator('.paint-modal-content[data-state="open"]');
          await dialog.waitFor();
          await assertTranslated(
            page,
            '.paint-modal-content[data-state="open"]',
            script,
            `${locale}, ${width}, ${name}`,
          );
          await page.keyboard.press('Escape');
          await dialog.waitFor({ state: 'detached' });
        }
      } finally {
        await page.close();
      }
    }
  }
}
