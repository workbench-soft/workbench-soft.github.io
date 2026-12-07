import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyAtomic, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse, historySaved } from './kinetic-history-support.ts';
import { portActivate, portDestination, portStart } from './kinetic-port-support.ts';
import type { PortFaults } from './kinetic-port-fault-route.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

export async function portPendingSmoke(page: Page, watches: HistoryWatch[], faults: PortFaults, ids: PortFixture) {
  await portStart(page, ids.third, 'signal-out');
  await portDestination(page, ids.gate, 'signal-in');
  const before = historyState(watches[0]),
    starts = watches.map((watch) => watch.states.length);
  faults.hold = true;
  await portActivate(page, '#connect-selected');
  await until(() => !!faults.held, 'The port command is held at the wire boundary');
  await page.locator('#connection-reason').filter({ hasText: 'pending edit' }).waitFor();
  assert.equal(await page.locator('#connect-selected').isDisabled(), true);
  assert.equal(await page.locator('#connect-selected').evaluate((node) => node === document.activeElement), true);
  await page.keyboard.press('Enter');
  await paint(page);
  assert.equal(new Set(watches[0].commands.map((command) => command.commandId)).size, 1);
  for (const watch of watches) assert.equal(historyState(watch).rev, before.rev);
  faults.held!.release();
  await until(
    () => watches.every((watch) => historyState(watch).rev === before.rev + 1),
    'One pending port edit commits',
  );
  await historySaved(page);
  historyAtomic(before, historyState(watches[0]).design, watches, starts);
  assert.equal(await page.locator('#connect-selected').evaluate((node) => node === document.activeElement), true);
  await historyReverse(page, watches, 'undo', before.design);
}
