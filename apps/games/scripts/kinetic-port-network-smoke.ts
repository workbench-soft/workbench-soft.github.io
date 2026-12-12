import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { emptyHistoryWatch, type HistoryWatch } from './kinetic-history-observer.ts';
import { portActivate, portFocus, portShot, portStart } from './kinetic-port-support.ts';
import { portFaultRoute } from './kinetic-port-fault-route.ts';
import { portPendingSmoke } from './kinetic-port-pending-smoke.ts';
import { portReload, portReplaySmoke } from './kinetic-port-replay-smoke.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

export async function portNetworkSmoke(source: Page, peers: HistoryWatch[], ids: PortFixture) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    watch = emptyHistoryWatch();
  const faults = await portFaultRoute(page, watch),
    errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  faults.unsupported = true;
  try {
    await joinFreeWorkshop(source, page);
    await connected(page);
    await until(() => watch.states.length > 0, 'The unsupported-protocol participant receives a scene');
    await selectPart(page, ids.third);
    await page.locator('#connection-reason').filter({ hasText: 'protocol is unavailable' }).waitFor();
    assert.equal(await page.locator('#connect-selected').isDisabled(), true);
    assert.equal(
      await page.locator('#connect-selected').getAttribute('disabled'),
      null,
      'Guarded action stays focusable',
    );
    await portActivate(page, '#connect-selected');
    await paint(page);
    assert.equal(watch.commands.length, 0);
    faults.unsupported = false;
    await portReload(page, watch);
    assert.equal(await page.locator('#inspector-connections').getAttribute('open'), null);
    await portStart(page, ids.third, 'signal-out');
    assert.equal(await page.locator('#inspector-connections').getAttribute('open'), '');
    assert.equal(watch.commands.length, 0, 'Native navigation after reload does not mutate the design');
    await portFocus(page, '#connect-selected');
    faults.offline = true;
    await faults.disconnect!();
    await page.waitForFunction(() => document.getElementById('status')?.textContent !== 'Connected');
    await page.locator('#connection-reason').filter({ hasText: 'Reconnect' }).waitFor();
    await paint(page);
    assert.equal(await page.locator('#connect-selected').evaluate((node) => node === document.activeElement), true);
    await portActivate(page, '#connect-selected');
    await paint(page);
    assert.equal(watch.commands.length, 0, 'Offline port actions never queue a mutation');
    faults.offline = false;
    await portReload(page, watch);
    await portPendingSmoke(page, [watch, ...peers], faults, ids);
    await portReplaySmoke(page, [watch, ...peers], faults, ids);
    assert.deepEqual(watch.rejected, []);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('Port network diagnostic:', watch.states.at(-1), watch.commands.slice(-4), error);
    await portShot(page, 'network-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
