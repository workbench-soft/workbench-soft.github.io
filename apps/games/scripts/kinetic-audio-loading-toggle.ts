import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { installAudioProbe } from './kinetic-audio-probe.ts';
import { audioSnapshot } from './kinetic-audio-support.ts';
import { audioStatus } from './kinetic-audio-accessibility-support.ts';
import { expandInspectorTools } from './kinetic-panel-smoke-support.ts';

export async function audioQuietToggle(browser: Browser, origin: string) {
  for (const input of ['pointer', 'keyboard']) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    try {
      await installAudioProbe(context);
      await context.addInitScript(() => localStorage.setItem('kinetic-sound', 'on'));
      const page = await context.newPage();
      assert.equal((await page.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
      await connected(page);
      await audioStatus(page, 'waiting');
      // Sound lives in the collapsed Project group; opening it from script is no gesture.
      await expandInspectorTools(page);
      const toggle = page.locator('#sound');
      await toggle.scrollIntoViewIfNeeded();
      if (input === 'pointer') {
        const box = await toggle.boundingBox();
        assert.ok(box);
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
      } else {
        // Focus is a fixture: no prior trusted gesture may unlock the context.
        await toggle.focus();
        await page.keyboard.down('Space');
      }
      assert.equal((await audioSnapshot(page)).contexts, 0, 'Holding ' + input + ' on Sound does not start audio');
      if (input === 'pointer') await page.mouse.up();
      else await page.keyboard.up('Space');
      await audioStatus(page, 'off');
      assert.equal((await audioSnapshot(page)).contexts, 0, 'Disabling remembered sound never creates a context');
    } finally {
      await context.close();
    }
  }
}
