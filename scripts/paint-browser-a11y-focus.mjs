import assert from 'node:assert/strict';

const dialogs = ['#save', '#upscale', '#tiltShift', '#liquify', '#colorCorrection', '#recentFiles', '#new'];
const focusedName = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

// Each control that has keyboard focus while its center lies outside every visible scroller.
async function hiddenInDialog(page) {
  const hidden = [];
  const steps = await page.evaluate(() => {
    const list = 'a[href], button, input, select, textarea, summary, [tabindex="0"]';
    return document.querySelector('[data-paint-modal]').querySelectorAll(list).length + 3;
  });
  for (const key of ['Shift+Tab', 'Tab', 'Tab']) await page.keyboard.press(key);
  for (let step = 0; step < steps; step++) {
    const control = await page.evaluate(() => {
      const element = document.activeElement;
      const modal = document.querySelector('[data-paint-modal]');
      if (!modal.contains(element)) return { name: 'focus left the dialog', visible: false };
      const box = element.getBoundingClientRect();
      const frame = modal.getBoundingClientRect();
      const visible = box.bottom > frame.top + 8 && box.top < frame.bottom - 8;
      return { name: element.id || element.getAttribute('aria-label') || element.textContent.trim(), visible };
    });
    if (!control.visible) hidden.push(control.name);
    await page.keyboard.press('Shift+Tab');
  }
  return hidden;
}

// WCAG 2.4.11: Tab in a scrolled dialog shows the control it reaches.
export async function verifyDialogFocus(browser, url) {
  await Promise.all(
    dialogs.map(async (trigger) => {
      const page = await browser.newPage({ viewport: { width: 640, height: 450 } });
      try {
        await page.goto(url);
        await page.locator(trigger + ':enabled').click();
        await page.locator('[data-paint-modal]').waitFor();
        assert.deepEqual(await hiddenInDialog(page), [], `${trigger} shows each focused control`);
      } finally {
        await page.close();
      }
    }),
  );
}

// WCAG 2.4.3: a button that disables itself hands focus to its neighbor.
export async function verifyKeptFocus(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const run = async (id, next) => {
      await page.locator(id).focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction((button) => document.querySelector(button).disabled, id);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      assert.equal(await focusedName(page), next, `${id} hands focus to ${next}`);
    };
    await page.locator('#layerAdd').click();
    await run('#undo', 'redo');
    await run('#redo', 'undo');
    await run('#layerDown', 'layerUp');
    await run('#layerUp', 'layerDown');
    await run('#layerDelete', 'layerRename');
  } finally {
    await page.close();
  }
}
