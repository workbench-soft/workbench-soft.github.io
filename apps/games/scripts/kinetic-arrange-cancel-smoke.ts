import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { previewRotation, rotationPoints } from './kinetic-arrange-pointer-support.ts';
import type { ArrangeFaults } from './kinetic-arrange-fault-route.ts';
import { arrangeReady, openArrange } from './kinetic-arrange-support.ts';
import arrangeDe from '../src/kinetic/i18n/text/arrange-panel/de.ts';

export async function arrangeCancelSmoke(
  a: Page,
  b: Page,
  watches: HistoryWatch[],
  faults: ArrangeFaults,
  ids: string[],
) {
  const selected = ids.slice(0, 6),
    outside = ids.at(-1)!;
  await selectGroup(a, selected);
  for (const change of ['peer', 'capability', 'phase'] as const) {
    console.log('Arrange: a native rotation preview cancels on ' + change + ' change');
    const parts = historyState(watches[0]).design.parts.filter((part) => selected.includes(part.id));
    const points = await rotationPoints(a, parts),
      count = watches[0].commands.length;
    await previewRotation(a, points);
    if (change === 'phase') {
      await b.locator('#play').click();
      await until(() => watches.every((watch) => historyState(watch).phase === 'running'), 'Peer starts simulation');
      await b.locator('#pause').click();
      await until(() => watches.every((watch) => historyState(watch).phase === 'paused'), 'Peer pauses simulation');
    } else {
      faults.unsupported = change === 'capability';
      await historyNudge(b, [watches[1], watches[0]], outside, 'right');
    }
    await a.mouse.up();
    assert.equal(watches[0].commands.length, count, 'Stale preview never commits after ' + change);
    assert.deepEqual(historyState(watches[0]).design, historyState(watches[1]).design);
    if (change === 'capability') {
      faults.unsupported = false;
      await historyNudge(b, [watches[1], watches[0]], outside, 'left');
      await arrangeReady(a, watches[0]);
    }
    if (change === 'phase') {
      await openArrange(a);
      assert.equal(await a.locator('#rotate-selection-right').isDisabled(), true);
      await b.locator('#reset').click();
      await until(() => watches.every((watch) => historyState(watch).phase === 'edit'), 'Reset restores editing');
    }
  }
  await openArrange(a);
  await a.locator('#arrange-angle').fill('27,5');
  await historyNudge(b, [watches[1], watches[0]], outside, 'right');
  await a.locator('#arrange-status').filter({ hasText: arrangeDe.cancelled }).waitFor();
  assert.equal(await a.locator('#arrange-angle').inputValue(), '15', 'A stale numeric draft is explicitly cancelled');
}
