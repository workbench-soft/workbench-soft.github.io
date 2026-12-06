import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { portActivate, portDestination, portSelect, portShot, portStart } from './kinetic-port-support.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

const connectionReady = () => {
  const button = document.getElementById('connect-selected') as HTMLButtonElement | null;
  return !!button && !button.disabled && button.getAttribute('aria-disabled') !== 'true';
};

export async function portPhaseSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: PortFixture) {
  await portStart(a, ids.third, 'signal-out');
  await portDestination(a, ids.gate, 'signal-in');
  const before = historyState(watches[0]).design,
    counts = watches.map((watch) => watch.commands.length);
  await portActivate(a, '#play');
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await a.locator('#connection-reason').filter({ hasText: 'Reset the simulation' }).waitFor();
  await portSelect(a, '#connection-port', 'signal-in');
  assert.equal(await a.locator('#connection-port').isEnabled(), true, 'Ports remain inspectable during simulation');
  await portActivate(a, '#connect-selected');
  await portActivate(a, '#pause');
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  assert.equal(await a.locator('#connect-selected').isDisabled(), true);
  await portActivate(a, '#connect-selected');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
  );
  assert.deepEqual(historyState(watches[0]).design, before);
  await portShot(a, 'paused-inspection');
  await portActivate(a, '#reset');
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await a.locator('#connect-selected').waitFor({ state: 'visible' });
  await a.waitForFunction(connectionReady);
  assert.equal(await a.locator('#connect-selected').isEnabled(), true);
}
