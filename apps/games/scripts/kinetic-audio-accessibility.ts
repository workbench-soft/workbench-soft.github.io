import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { installAudioProbe } from './kinetic-audio-probe.ts';
import { audioKeyboard } from './kinetic-audio-accessibility-keyboard.ts';
import { audioAdaptiveLayout } from './kinetic-audio-accessibility-layout.ts';
import { audioEvidence } from './kinetic-audio-accessibility-support.ts';

export async function audioAccessibility(browser: Browser, origin: string) {
  for (const width of [1280, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 800 },
      colorScheme: 'dark',
    });
    const errors: string[] = [];
    try {
      await installAudioProbe(context);
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(error.message));
      assert.equal((await page.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
      await connected(page);
      await audioKeyboard(page);
      await audioEvidence(page, 'kinetic-audio-keyboard-' + width);
      if (width === 390) await audioAdaptiveLayout(page);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  const report = {
    check: 'kinetic-audio-accessibility',
    passed: true,
    checks: [
      'keyboard-only entry and traversal',
      'focus continuity and visibility',
      'native preview',
      'WCAG 2.2 AA axe rules',
      '320px reflow',
      '200% mixer text and spacing fixture',
      'short viewport',
      'forced colors',
      'reduced motion',
    ],
    scan: 'Direct axe.run in the frame-free sound panel; all configured WCAG rules remain enabled.',
    limits: 'Accessibility tree and native keyboard checks do not replace physical screen-reader acceptance.',
  };
  console.log(JSON.stringify(report));
  return report;
}
