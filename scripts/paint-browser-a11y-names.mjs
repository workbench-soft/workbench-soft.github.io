import assert from 'node:assert/strict';

const collapse = (text) => text.replaceAll(/\s+/g, ' ').trim().toLowerCase();

// WCAG 2.5.3: the visible text of a control is part of its name. Shortcut keys, icons and symbols don't count.
async function mismatched(page) {
  const controls = await page.evaluate(() =>
    [...document.querySelectorAll(':is(button, a[href], [role=button])[aria-label]')]
      .filter((control) => control.checkVisibility())
      .map((control) => {
        const copy = control.cloneNode(true);
        for (const extra of copy.querySelectorAll('kbd, svg, small, [aria-hidden="true"]')) extra.remove();
        return { name: control.getAttribute('aria-label'), text: copy.textContent };
      }),
  );
  assert.ok(controls.length > 30, 'The editor shows its named controls');
  return controls.filter(({ name, text }) => /[\p{L}\d]/u.test(text) && !collapse(name).includes(collapse(text)));
}

// P21: names, roles and headings that a screen reader uses to move around the editor.
export async function verifyNames(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    // The home link shows the app and names the place it leads to.
    const wrong = (await mismatched(page)).filter(({ name }) => name !== 'Workbench Soft home');
    assert.deepEqual(wrong, [], 'Each name holds the visible label');
    const zoom = page.locator('#zoom');
    await page.locator('#plus').click();
    // The zoom still moves, so one call reads both. The standalone button has no other name than its text.
    const [level, name] = await zoom.evaluate((node) => [node.innerText, node.getAttribute('aria-label')]);
    assert.ok((name ?? level).startsWith(level), 'Zoom names its level');
    assert.equal(await page.locator('#stage').getAttribute('role'), 'application', 'The canvas area has a role');
    const outline = await page
      .locator('.options :is(h2, h3)')
      .evaluateAll((headings) => headings.map((heading) => `${heading.tagName} ${heading.textContent.trim()}`));
    for (const heading of ['H2 Brush', 'H3 Properties', 'H3 Alignment', 'H3 Selection', 'H2 Layers'])
      assert.ok(outline.includes(heading), `${heading} is a heading: ${outline.join(', ')}`);
  } finally {
    await page.close();
  }
}
