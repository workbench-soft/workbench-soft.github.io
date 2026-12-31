import { setTimeout as wait } from 'node:timers/promises';

/** Runs the phone audit library after its source has crossed the WebDriver bridge. */
function loadAuditScript(source) {
  const script = document.createElement('script');
  script.textContent = source;
  document.head.append(script);
  script.remove();
}

/** The page in the shape of the phone tab, so the checks of the Android phone run in Safari too. */
export function safariTab(page) {
  return {
    wait,
    evaluate: page.call,
    until: (check, label, ...args) =>
      page.waitForFunction(`(args) => (${check})(...args)`, args).catch((error) => {
        throw new Error('Safari did not reach: ' + label, { cause: error });
      }),
    async send(method, { expression, type, key } = {}) {
      if (method === 'Runtime.evaluate') await page.call(loadAuditScript, expression);
      else if (method === 'Input.dispatchKeyEvent' && type === 'keyDown') await page.keyboard.press(key);
    },
  };
}

/** Opens the editor with an empty project. */
export async function openEditor(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  return { page, errors, tab: safariTab(page) };
}
