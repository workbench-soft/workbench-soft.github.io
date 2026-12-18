import assert from 'node:assert/strict';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';

const retouch = ['smudge', 'spotHealing', 'healing', 'clone', 'smoothing', 'dodge', 'burn'];
const sizes = [
  { width: 1280, height: 900, touch: false },
  { width: 390, height: 844, touch: true },
  { width: 844, height: 390, touch: true },
];

// R06d: the Retouch group works by keyboard and touch and passes axe at desktop, phone and landscape sizes.
export async function verifyRetouchAcceptance(browser, url, axe) {
  for (const size of sizes) {
    const label = `${size.width}x${size.height}`;
    const context = await browser.newContext({ viewport: size, hasTouch: size.touch, isMobile: size.touch });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('#layerList .layer-row'), undefined, { timeout: 15000 });
      await openCombinedProject(page, Buffer.from(JSON.stringify(await liquifyEditorProject(page))));
      const tool = (id) => page.locator(`.tools[data-paint-react] [data-tool="${id}"]`);
      const minimum = size.touch ? 43.5 : 24;
      for (const id of retouch) {
        const box = await tool(id).boundingBox();
        assert.ok(box && box.height >= minimum && box.width >= 24, `${id} target size at ${label}`);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 0, 'No sideways scrolling at ' + label);

      await tool('dodge').focus();
      await page.keyboard.press('Enter');
      assert.equal(await tool('dodge').getAttribute('aria-pressed'), 'true', 'Enter picks Dodge at ' + label);
      await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
      const strength = page.locator('#strength');
      await strength.focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await strength.inputValue(), '51', 'Arrow keys move Strength at ' + label);
      assert.match(await page.locator('#strengthValue').innerText(), /51/);

      await tool('healing').focus();
      await page.keyboard.press('Space');
      assert.equal(await tool('healing').getAttribute('aria-pressed'), 'true', 'Space picks Healing at ' + label);
      const sample = page.locator('#sample');
      if (size.touch) await sample.tap();
      else await sample.click();
      const image = await page.locator('#image').boundingBox();
      const at = [image.x + image.width * 0.25, image.y + image.height * 0.5];
      if (size.touch) await page.touchscreen.tap(at[0], at[1]);
      else await page.mouse.click(at[0], at[1]);
      assert.match(await page.locator('#status').innerText(), /Source set/, 'Source pick at ' + label);

      await page.addScriptTag({ path: axe });
      const violations = await page.evaluate(async () => {
        const run = (target) => window.axe.run(target, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] });
        const results = [await run('.tools'), await run('.options')];
        return results.flatMap((r) =>
          r.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
        );
      });
      assert.deepEqual(violations, [], 'Retouch palette and options pass axe at ' + label);
      assert.deepEqual(errors, [], 'No page errors at ' + label);
    } finally {
      await context.close();
    }
  }
}
