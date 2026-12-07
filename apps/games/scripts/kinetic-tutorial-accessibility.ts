import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Browser, Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { visibleTutorialControl, tutorialNoOverflow } from './kinetic-tutorial-control.ts';
import { latest, watchGroup } from './kinetic-group-observer.ts';
import {
  openTutorialHelp,
  startTutorial,
  tutorialShot,
  tutorialStep,
  tutorialHeadingFocused,
} from './kinetic-tutorial-support.ts';

async function auditTutorial(page: Page, selector: string) {
  const result = await new AxeBuilder({ page })
    .include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  assert.deepEqual(result.violations, [], 'Tutorial accessibility: ' + selector);
}

export async function tutorialAccessibility(browser: Browser, origin: string) {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 320, height: 640 },
    { width: 667, height: 375 },
  ]) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
    try {
      const page = await context.newPage();
      const watch = watchGroup(page);
      await page.goto(origin + '/games/kinetic/?new=1');
      await connected(page);
      await openTutorialHelp(page);
      await visibleTutorialControl(page, '#tutorial-start');
      await visibleTutorialControl(page, '#tutorial-language');
      await tutorialNoOverflow(page);
      await auditTutorial(page, 'dialog');
      await tutorialShot(page, 'welcome-' + viewport.width + 'x' + viewport.height);
      await page.keyboard.press('Escape');
      await page.locator('.tutorial-preview').waitFor({ state: 'detached' });
      for (const selector of ['#level', '#tutorial-help', '#campaign-open', '#share'])
        await visibleTutorialControl(page, selector);
      await startTutorial(page, watch);
      for (const selector of ['#level', '#tutorial-help', '#campaign-open', '#share'])
        await visibleTutorialControl(page, selector);
      const before = structuredClone(latest(watch).design);
      const edits = watch.edits.length;
      for (const id of ['tutorial-show', 'tutorial-skip', 'tutorial-stop'])
        await visibleTutorialControl(page, '#' + id);
      await tutorialNoOverflow(page);
      await auditTutorial(page, '#tutorial-guide');
      await page.locator('#tutorial-skip').click();
      await tutorialStep(page, 'platform');
      await tutorialHeadingFocused(page);
      if (viewport.width === 320) {
        const heading = await page.locator('#tutorial-step-title').boundingBox();
        const guide = await page.locator('#tutorial-guide').boundingBox();
        assert.ok(heading && guide && heading.y >= guide.y, 'Current lesson heading stays visible on small phones');
      }
      assert.deepEqual(latest(watch).design, before, 'Skipping is explicit and never performs the task');
      assert.equal(watch.edits.length, edits);
      await tutorialShot(page, 'guide-' + viewport.width + 'x' + viewport.height);
      await page.emulateMedia({ forcedColors: 'active' });
      await visibleTutorialControl(page, '#tutorial-show');
      await tutorialNoOverflow(page);
      await auditTutorial(page, '#tutorial-guide');
      await tutorialShot(page, 'forced-colors-' + viewport.width);
    } finally {
      await context.close();
    }
  }
}
