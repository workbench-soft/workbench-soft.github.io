import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import {
  emptyFragmentWorkshop,
  fragmentPlace,
  fragmentLink,
  fragmentSetting,
} from './kinetic-fragment-fixture-support.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { runReady } from './kinetic-run-support.ts';
import type { TraceWatch } from './kinetic-trace-observer.ts';

export async function traceFixture(host: Page, viewer: Page, watches: TraceWatch[]) {
  await openPanel(host, 'inspector');
  await host.getByRole('button', { name: 'New private workshop', exact: true }).click();
  await host.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await runReady(host, watches[0]);
  await emptyFragmentWorkshop(host, [watches[0]]);
  const ids = {
    source: await fragmentPlace(host, [watches[0]], 'manualSwitch', 180, 100),
    timer: await fragmentPlace(host, [watches[0]], 'adjustableTimer', 280, 100),
    fan: await fragmentPlace(host, [watches[0]], 'switchedFan', 380, 100),
    ball: await fragmentPlace(host, [watches[0]], 'ball', 600, 100),
    floor: await fragmentPlace(host, [watches[0]], 'beam', 600, 180),
  };
  await fragmentSetting(host, [watches[0]], ids.source, 0, '1');
  await fragmentSetting(host, [watches[0]], ids.timer, 0, '12');
  await fragmentLink(host, [watches[0]], ids.source, ids.timer);
  await fragmentLink(host, [watches[0]], ids.timer, ids.fan);
  await host.getByRole('button', { name: 'Manage invitations', exact: true }).click();
  await host.getByLabel('Invitation permission').selectOption('viewer');
  await host.getByRole('button', { name: 'Create invitation', exact: true }).click();
  const invitation = host.getByLabel('Invitation link');
  await invitation.waitFor();
  await viewer.goto(await invitation.inputValue());
  await connected(viewer);
  await until(() => !!watches[1].current && !!watches[1].states.at(-1)?.history, 'Viewer receives authoritative state');
  assert.equal(watches[1].received.findLast((packet) => packet.value.t === 'state')?.value.inspectionProtocol, 1);
  assert.notEqual(watches[0].actors.at(-1), watches[1].actors.at(-1));
  assert.equal(new URL(viewer.url()).hash, '', 'Invitation secret is removed after redemption');
  for (const id of ['play', 'step', 'pause', 'reset', 'history-undo'])
    assert.equal(await viewer.locator('#' + id).isDisabled(), true, 'Viewer cannot operate ' + id);
  return ids;
}
export type TraceIds = Awaited<ReturnType<typeof traceFixture>>;
