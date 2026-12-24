import assert from 'node:assert/strict';

const sizes = [
  { name: '400% zoom', width: 320, height: 256 },
  { name: '400% zoom of a wide, short window', width: 480, height: 180 },
  { name: '200% zoom', width: 640, height: 450 },
  { name: 'phone portrait', width: 390, height: 844, touch: true },
  { name: 'small phone portrait', width: 360, height: 780, touch: true },
  { name: 'phone landscape', width: 844, height: 390, touch: true },
  { name: 'half of a wide window', width: 1000, height: 800 },
  { name: '200% text', width: 1280, height: 900, text: '200%' },
];

// Tabs through the editor and returns each control that no part of the window shows.
async function hiddenFocus(page) {
  const hidden = [];
  const seen = new Set();
  await page.evaluate(() => document.activeElement?.blur());
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const control = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      const box = element.getBoundingClientRect();
      const inset = 4;
      const points = [
        [box.x + box.width / 2, box.y + box.height / 2],
        [box.x + inset, box.y + inset],
        [box.right - inset, box.bottom - inset],
      ];
      const label = element.closest('label');
      const visible = points.some(([x, y]) => {
        const hit = document.elementFromPoint(x, y);
        return hit && (element.contains(hit) || label?.contains(hit));
      });
      return { name: element.id || element.dataset.tool || element.textContent.trim(), visible };
    });
    if (!control) break;
    if (!control.visible && control.name !== 'stage') hidden.push(control.name);
    seen.add(control.name);
  }
  assert.ok(seen.size > 50, 'Tab reaches the tools, the properties and the zoom buttons');
  return hidden;
}

// P21.1 and P21.2: each size keeps the canvas usable and shows the control that has focus.
export async function verifyReflow(browser, url) {
  for (const { name, width, height, touch = false, text = '100%' } of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    try {
      await page.goto(url);
      await page.locator('#layerList .layer-row').first().waitFor();
      await page.evaluate((size) => (document.documentElement.style.fontSize = size), text);
      const layout = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - innerWidth,
        header: document.querySelector('header').getBoundingClientRect().height,
        canvas: document.getElementById('viewport').getBoundingClientRect().height,
        tools: document.querySelector('.tools').getBoundingClientRect().height,
      }));
      assert.ok(layout.sideways <= 0, `${name}: no sideways scrolling`);
      assert.ok(layout.canvas >= 120, `${name}: canvas is ${layout.canvas} px high`);
      assert.ok(layout.tools >= 120, `${name}: tool strip is ${layout.tools} px high`);
      if (touch) assert.ok(layout.header <= 120, `${name}: header takes ${layout.header} px, more than two rows`);
      assert.deepEqual(await hiddenFocus(page), [], `${name}: focused controls are visible`);
    } finally {
      await page.close();
    }
  }
}
