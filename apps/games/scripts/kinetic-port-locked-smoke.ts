import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { portActivate, portSelect, portShot, portStart } from './kinetic-port-support.ts';
import { portCommit } from './kinetic-port-commit.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { chooseCuratedMission } from './kinetic-choose-curated-mission.ts';

export async function portLockedSmoke(page: Page, watches: HistoryWatch[]) {
  page.once('dialog', (dialog) => void dialog.accept());
  await chooseCuratedMission(page, -19);
  await until(
    () => watches.every((watch) => historyState(watch).level === -19),
    'Both authors receive the authored gear mission',
  );
  const driver = await fragmentPlace(page, watches, 'gearDrive', 470, 300);
  const before = historyState(watches[0]).design;
  const anchor = before.parts.find((part) => part.id === 'challenge-receiver')!;
  await portStart(page, driver, 'axle');
  await portSelect(page, '#part-picker', anchor.id);
  await portSelect(page, '#connection-port', 'axle');
  assert.equal(
    await page.locator('#snap-connection').isDisabled(),
    true,
    'A locked endpoint is never moved by snapping',
  );
  const count = watches[0].commands.length;
  await portActivate(page, '#snap-connection');
  await paint(page);
  assert.equal(watches[0].commands.length, count);
  await portStart(page, anchor.id, 'axle');
  await portSelect(page, '#part-picker', driver);
  await portSelect(page, '#connection-port', 'axle');
  const snapped = await historyCommit(page, watches, () => portActivate(page, '#snap-connection'), undefined, 'edit');
  assert.deepEqual(
    snapped.after.design.parts.find((part) => part.id === anchor.id),
    anchor,
  );
  assert.equal(snapped.after.design.parts.find((part) => part.id === driver)?.x, 480);
  const linked = await portCommit(page, watches);
  assert.equal(linked.link.type, 'gear', 'Locked endpoints remain connectable');
  assert.match((await page.locator('#connection-reason').textContent()) ?? '', /connector allowances are used/);
  assert.equal(await page.locator('#connect-selected').isDisabled(), true);
  const full = watches[0].commands.length;
  await portActivate(page, '#connect-selected');
  await paint(page);
  assert.equal(watches[0].commands.length, full, 'Exhausted mission allowance cannot send another connection');
  await portShot(page, 'locked-anchor-and-mission-limit');
}
