import { openFreeWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { emptyHistoryWatch, watchHistory } from './kinetic-history-observer.ts';
import { arrangeFaultRoute } from './kinetic-arrange-fault-route.ts';
import { arrangeReady, arrangeShot } from './kinetic-arrange-support.ts';
import { arrangeFixture } from './kinetic-arrange-fixture.ts';
import { arrangeBasicSmoke } from './kinetic-arrange-basic-smoke.ts';
import { arrangePointerSmoke } from './kinetic-arrange-pointer-smoke.ts';
import { arrangeTouchSmoke } from './kinetic-arrange-touch-smoke.ts';
import { arrangeCancelSmoke } from './kinetic-arrange-cancel-smoke.ts';
import { arrangeResponsiveSmoke } from './kinetic-arrange-responsive-smoke.ts';
import { arrangeReplaySmoke } from './kinetic-arrange-replay-smoke.ts';
import { arrangeConflictSmoke } from './kinetic-arrange-conflict-smoke.ts';

export async function arrangeRoomSmoke(source: Page) {
  const browser = source.context().browser()!;
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'de-DE' });
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'de-DE',
    isMobile: true,
    hasTouch: true,
  });
  const a = await desktop.newPage(),
    b = await mobile.newPage();
  const watches = [emptyHistoryWatch(), watchHistory(b)],
    errors: string[] = [];
  const faults = await arrangeFaultRoute(a, watches[0]);
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    await openFreeWorkshop(a, source.url());
    await arrangeReady(a, watches[0]);
    await joinFreeWorkshop(a, b);
    await arrangeReady(b, watches[1]);
    const { ids, selected } = await arrangeFixture(a, watches);
    await arrangeBasicSmoke(a, watches, selected);
    await arrangePointerSmoke(a, watches, selected);
    await arrangeTouchSmoke(b, [watches[1], watches[0]], selected);
    await arrangeResponsiveSmoke(b, [watches[1], watches[0]], selected);
    await arrangeCancelSmoke(a, b, watches, faults, ids);
    await arrangeReplaySmoke(a, watches, faults, selected);
    await arrangeConflictSmoke(a, b, watches, ids);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
    );
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('Arrangement room failure', error);
    for (const [index, page] of [a, b].entries()) {
      console.error('Arrangement peer ' + index, watches[index].states.at(-1), watches[index].commands.slice(-3));
      await arrangeShot(page, 'failure-' + index).catch(() => undefined);
    }
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
