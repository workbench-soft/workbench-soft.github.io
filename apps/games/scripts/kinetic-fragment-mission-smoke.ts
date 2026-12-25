import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { authoredId } from '../src/shared/machine-authored-public.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { selectPart, paint } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { clipboardHeld, releaseClipboard, setClipboardFault } from './kinetic-fragment-clipboard-faults.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import { fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { fragmentShot, fragmentText } from './kinetic-fragment-support.ts';
import { campaignId } from '../src/shared/machine-curated-campaign.ts';

export async function fragmentMissionSmoke(a: Page, b: Page, watches: HistoryWatch[]) {
  console.log(
    'Fragments guards: changing missions cancels delayed Paste; locked fixtures and inventory stay protected',
  );
  const source = historyState(watches[0]).design;
  const mission = campaignId(authoredId(0));
  assert.equal(getLevel(mission)?.budget, 1, 'The guard fixture has one editable part');
  assert.deepEqual(getLevel(mission)?.inventory, { hamster: 1 });
  await a.bringToFront();
  await a.evaluate((text) => navigator.clipboard.writeText(text), fragmentText(source));
  await selectGroup(
    a,
    source.parts.map((part) => part.id),
  );
  await setClipboardFault(a, 'read');
  await a.locator('#paste-selection').click();
  await clipboardHeld(a);
  b.once('dialog', (dialog) => void dialog.accept());
  await b.locator('#campaign-open').click();
  const campaign = b.getByRole('dialog');
  await campaign.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
  await campaign.getByLabel('Search campaign', { exact: true }).fill('Hamster express');
  await campaign.locator(`[data-campaign-mission="${campaignId(-2)}"]`).click();
  await until(
    () => watches.every((watch) => historyState(watch).level === mission),
    'The new mission replaces both room views',
  );
  const before = historyState(watches[0]),
    commands = watches[0].commands.length;
  await releaseClipboard(a);
  await a.locator('#clipboard-status').filter({ hasText: 'Paste cancelled because' }).waitFor({ state: 'attached' });
  await selectPart(a, before.design.parts[0].id);
  for (const id of ['duplicate', 'delete', 'copy-selection'])
    assert.equal(await a.locator('#' + id).isDisabled(), true);
  await a.locator('#board').press('Delete');
  await paint(a);
  assert.equal(watches[0].commands.length, commands);
  assert.deepEqual(historyState(watches[0]).design, before.design);
  await openClipboardText(a);
  await a.locator('#clipboard-text').fill(fragmentText(source));
  await a.locator('#paste-text').click();
  await a
    .locator('#clipboard-status')
    .filter({ hasText: /fit|limit|inventory|room/ })
    .waitFor({ state: 'attached' });
  assert.equal(watches[0].commands.length, commands, 'Mission inventory rejects the complete foreign fragment');
  await fragmentPlace(a, watches, 'hamster', 300, 200);
  assert.equal(await a.locator('#duplicate').isDisabled(), true, 'A full one-part mission budget disables Duplicate');
  await fragmentShot(a, 'locked-inventory-guards');
}
