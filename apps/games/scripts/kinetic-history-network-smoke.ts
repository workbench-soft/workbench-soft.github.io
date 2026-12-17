import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyFaultRoute } from './kinetic-history-fault-route.ts';
import { emptyHistoryWatch, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReady, historySaved, historyShot, historyUi } from './kinetic-history-support.ts';
import { historyReplaySmoke } from './kinetic-history-replay-smoke.ts';

export async function historyNetworkSmoke(source: Page, peers: HistoryWatch[], ball: string) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const guest = await context.newPage();
  const watch = emptyHistoryWatch();
  const faults = await historyFaultRoute(guest, watch);
  const errors: string[] = [];
  guest.on('pageerror', (error) => errors.push(error.message));
  faults.unsupported = true;
  try {
    await joinFreeWorkshop(source, guest);
    await connected(guest);
    await until(() => !!watch.states.at(-1)?.history, 'Unsupported-capability peer receives ordinary room state');
    await historySaved(guest);
    const move = await historyNudge(guest, [watch, ...peers], ball, 'right');
    await openPanel(guest, 'inspector');
    assert.equal(await guest.locator('#inspector-history-undo').isDisabled(), true);
    assert.match((await guest.locator('#history-undo-reason').textContent()) ?? '', /unavailable in this room/);
    const count = watch.commands.length;
    await guest.locator('#board').press('ControlOrMeta+z');
    await paint(guest);
    assert.equal(watch.commands.length, count, 'Unsupported history never falls back to a raw edit');
    assert.deepEqual(historyState(watch).design, move.after.design);
    faults.unsupported = false;
    await guest.reload();
    await historyReady(guest, watch);
    await historyUi(guest, watch);

    console.log('History connection: saved history stays available after a deliberate socket outage');
    const own = historyView(watch);
    faults.offline = true;
    assert.ok(faults.disconnect);
    await faults.disconnect();
    await guest.waitForFunction(() => document.getElementById('status')?.textContent !== 'Connected');
    await openPanel(guest, 'inspector');
    await guest.locator('#history-undo-reason').filter({ hasText: 'Reconnect' }).waitFor({ state: 'attached' });
    assert.equal(await guest.locator('#inspector-history-undo').isDisabled(), true);
    assert.match((await guest.locator('#history-undo-reason').textContent()) ?? '', /Reconnect/);
    await guest.locator('#board').press('ControlOrMeta+z');
    await paint(guest);
    assert.equal(watch.commands.length, count, 'Disconnected shortcuts do not enqueue a history operation');
    faults.offline = false;
    await guest.reload();
    await historyReady(guest, watch);
    assert.deepEqual(historyView(watch), own, 'The same participant retains server history after reconnect');
    await historyShot(guest, 'reconnected');
    await historyReplaySmoke(guest, [watch, ...peers], faults, move.before.design);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('History network failure:', error, watch.states.at(-1), watch.commands.slice(-4));
    await historyShot(guest, 'network-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
