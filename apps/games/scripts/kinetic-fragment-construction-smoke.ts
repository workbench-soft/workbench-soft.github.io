import { openFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { watchHistory } from './kinetic-history-observer.ts';
import { emptyFragmentWorkshop } from './kinetic-fragment-fixture-support.ts';
import { fragmentReady, fragmentShot } from './kinetic-fragment-support.ts';
import { buildFragmentChain, normalizedChain } from './kinetic-fragment-chain.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { fragmentTab } from './kinetic-fragment-keyboard-support.ts';

export async function fragmentConstructionSmoke(source: Page) {
  const browser = source.context().browser()!;
  const contexts = await Promise.all([
    browser.newContext({ viewport: { width: 1280, height: 800 } }),
    browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }),
  ]);
  const designs = [];
  try {
    for (const [index, context] of contexts.entries()) {
      const page = await context.newPage(),
        watch = watchHistory(page);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await openFreeWorkshop(page, source.url());
      await fragmentReady(page, watch);
      await emptyFragmentWorkshop(page, [watch]);
      console.log(
        'Fragments construction: 30 connected parts using ' +
          (index ? 'native touch controls' : 'only native keyboard navigation'),
      );
      designs.push(normalizedChain(await buildFragmentChain(page, [watch], 30, index === 0)));
      if (index) await page.locator('#zoom-reset').tap();
      else {
        await fragmentTab(page, '#zoom-reset');
        await page.keyboard.press('Enter');
      }
      await fragmentShot(page, index ? '30-parts-touch' : '30-parts-keyboard');
      const recent = page.locator('#recent-projects-panel > details > summary');
      if (await recent.isVisible()) {
        const box = await recent.boundingBox();
        assert.ok(box && box.height >= 44, 'Recent workshops has a full-size interactive target');
      }
      await accessibilitySmoke([page]);
      assert.deepEqual(watch.rejected, []);
      assert.deepEqual(errors, []);
    }
    assert.deepEqual(designs[1], designs[0], 'Keyboard and touch construct the same 30-part mechanism');
  } finally {
    for (const context of contexts) await context.close();
  }
}
