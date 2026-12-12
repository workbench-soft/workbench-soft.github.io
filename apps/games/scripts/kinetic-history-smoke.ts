import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { historyFixture } from './kinetic-history-fixture.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { historyReady, historyShot } from './kinetic-history-support.ts';
import { historyBasicSmoke } from './kinetic-history-basic-smoke.ts';
import { historyLinksSmoke } from './kinetic-history-links-smoke.ts';
import { historyPeerSmoke } from './kinetic-history-peer-smoke.ts';
import { historyPhaseSmoke, historyMissionSmoke } from './kinetic-history-phase-smoke.ts';
import { historyKeyboardSmoke } from './kinetic-history-keyboard-smoke.ts';
import { historyMobileSmoke } from './kinetic-history-mobile-smoke.ts';
import { historyNetworkSmoke } from './kinetic-history-network-smoke.ts';
import { historyConflictSmoke } from './kinetic-history-conflict-smoke.ts';
import { historyGroupSmoke } from './kinetic-history-group-smoke.ts';

export async function historySmoke(source: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const watches = [watchHistory(a), watchHistory(b)];
  const errors: string[] = [];
  const origin = new URL(source.url()).origin;
  for (const page of [a, b]) {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin)
        errors.push(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
    });
  }
  try {
    if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
    console.log('History smoke: fresh independent authors, disposable room and initial-socket observers');
    await openMissionTransitionWorkshop(a, source.url());
    await historyReady(a, watches[0]);
    await joinFreeWorkshop(a, b);
    await historyReady(b, watches[1]);
    const ids = await historyFixture(a, b, watches);
    await historyBasicSmoke(a, watches, ids);
    await historyLinksSmoke(a, watches, ids);
    await historyGroupSmoke(a, b, watches, ids);
    await historyPeerSmoke(a, b, watches, ids);
    await historyPhaseSmoke(a, b, watches, ids);
    await historyKeyboardSmoke(a, watches, ids[2]);
    await historyMobileSmoke(b, [watches[1], watches[0]], ids);
    await historyNetworkSmoke(a, watches, ids[2]);
    await historyConflictSmoke(a, b, watches, ids);
    await historyMissionSmoke(a, b, watches);
    for (const page of [a, b]) {
      await openPanel(page, 'inspector');
      await page.locator('#inspector-history-undo').scrollIntoViewIfNeeded();
    }
    await accessibilitySmoke([a, b]);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
    );
    assert.deepEqual(errors, []);
    console.log(
      'Kinetic history smoke passed: atomic Undo/Redo, author isolation, peer conflicts, recovery, keyboard and mobile.',
    );
  } catch (error) {
    console.error('Kinetic history smoke failed:', error);
    for (const [index, page] of [a, b].entries()) {
      console.log(
        'History diagnostic ' +
          index +
          ': ' +
          JSON.stringify({
            state: watches[index].states.at(-1),
            commands: watches[index].commands.slice(-5),
            rejected: watches[index].rejected,
            status: await page
              .locator('#history-status')
              .textContent()
              .catch(() => null),
          }),
      );
      await historyShot(page, 'failure-' + index).catch(() => undefined);
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
