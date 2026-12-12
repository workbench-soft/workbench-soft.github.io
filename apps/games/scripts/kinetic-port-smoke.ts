import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { watchHistory } from './kinetic-history-observer.ts';
import { historyReady } from './kinetic-history-support.ts';
import { portFixture } from './kinetic-port-fixture.ts';
import { portLinksSmoke } from './kinetic-port-links-smoke.ts';
import { portMechanicalSmoke } from './kinetic-port-mechanical-smoke.ts';
import { portNetworkSmoke } from './kinetic-port-network-smoke.ts';
import { portPhaseSmoke } from './kinetic-port-phase-smoke.ts';
import { portLayoutSmoke } from './kinetic-port-layout-smoke.ts';
import { portLockedSmoke } from './kinetic-port-locked-smoke.ts';
import { portLocalSmoke } from './kinetic-port-local-smoke.ts';
import { portShot } from './kinetic-port-support.ts';
import { portTimings } from './kinetic-port-commit.ts';
import { quickConnectionSmoke } from './kinetic-quick-connection-smoke.ts';
import { canvasConnectionSmoke } from './kinetic-port-canvas-smoke.ts';

export async function portSmoke(source: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage(),
    b = await mobile.newPage();
  const watches = [watchHistory(a), watchHistory(b)],
    errors: string[] = [];
  const origin = new URL(source.url()).origin;
  for (const page of [a, b]) {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === origin)
        errors.push('HTTP ' + response.status() + ': ' + new URL(response.url()).pathname);
    });
  }
  try {
    if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
    await openMissionTransitionWorkshop(a, origin);
    await historyReady(a, watches[0]);
    await joinFreeWorkshop(a, b);
    await historyReady(b, watches[1]);
    const ids = await portFixture(a, watches);
    await canvasConnectionSmoke(a, watches, ids);
    await canvasConnectionSmoke(b, [watches[1], watches[0]], ids, true);
    await quickConnectionSmoke(a, watches, ids);
    await quickConnectionSmoke(b, [watches[1], watches[0]], ids, true);
    await portLinksSmoke(a, b, watches, ids);
    await portMechanicalSmoke(a, b, watches, ids);
    await portNetworkSmoke(a, watches, ids);
    await portPhaseSmoke(a, b, watches, ids);
    await portLayoutSmoke(b, ids);
    await portLockedSmoke(a, watches);
    await portLocalSmoke(a);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
    );
    assert.deepEqual(errors, []);
    console.log('Port operation timings: ' + JSON.stringify(portTimings));
    console.log(
      'Kinetic port authoring passed: typed endpoints, atomic links, snap, conflicts, replay, local persistence and accessibility.',
    );
  } catch (error) {
    for (const [index, page] of [a, b].entries()) {
      console.error('Port diagnostic ' + index, watches[index].states.at(-1), watches[index].commands.slice(-4));
      await portShot(page, 'failure-' + index).catch(() => undefined);
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
