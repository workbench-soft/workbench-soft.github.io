import { openFreeWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { clearWorkshop, connected, place, until } from './kinetic-smoke-helpers.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import { expectGroup, groupBox, openGroup } from './kinetic-group-support.ts';
import { latest, peersAgree, type GroupWatch } from './kinetic-group-observer.ts';

export async function groupFixture(a: Page, peer: Page, watches: GroupWatch[]) {
  console.log('Group selection: locked mission fixtures and public select-all');
  const fixed = latest(watches[0]).design.parts.map((part) => part.id);
  assert.ok(fixed.length > 0, 'The fresh mission contains locked fixtures');
  await openPanel(a, 'library');
  await a.locator('[data-kind="hamster"]').click();
  await openPanel(a, 'inspector');
  await a.locator('#place-center').click();
  await until(() => latest(watches[0]).design.parts.length === fixed.length + 1, 'One editable mission part placed');
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const hamster = await a.locator('#part-picker').inputValue();
  assert.ok(hamster && !fixed.includes(hamster));
  await openGroup(a);
  for (const id of fixed) assert.equal(await groupBox(a, id).isDisabled(), true, 'Locked fixture checkbox is disabled');
  const baseline = watches[0].edits.length;
  await a.locator('#clear-selection').click();
  await expectGroup(a, []);
  await a.locator('#select-all-parts').click();
  await expectGroup(a, [hamster]);
  assert.equal(await a.locator('#select-all-parts').isDisabled(), true, 'All editable parts are already selected');
  await a.locator('#clear-selection').click();
  await expectGroup(a, []);
  await a.locator('#board').press('ControlOrMeta+a');
  await expectGroup(a, [hamster]);
  await selectPart(a, fixed[0]);
  assert.equal(await a.locator('#precise-x').isDisabled(), true, 'The single picker still inspects locked fixtures');
  await groupBox(a, hamster).check();
  await expectGroup(a, [hamster]);
  assert.equal(watches[0].edits.length, baseline, 'Selecting locked and editable parts does not mutate them');

  console.log('Group fixture: linked gears and one untouched part');
  await openFreeWorkshop(a);
  await joinFreeWorkshop(a, peer);
  await connected(peer);
  await clearWorkshop(a);
  const driver = await place(a, 'gearDrive', 'Motor gear', 400, 300);
  const gear = await place(a, 'gearSmall', 'Small gear', 456, 300);
  const spare = await place(a, 'ball', 'Brass ball', 700, 450);
  await selectPart(a, driver);
  await a.locator('#connect-selected').click();
  await selectPart(a, gear);
  await a.locator('#connect-selected').click();
  await until(() => latest(watches[1]).design.links.length === 1, 'The linked pair reaches the peer');
  await peersAgree(watches);
  assert.ok(
    watches[0].edits.some((command) => command.edit?.t === 'put'),
    'Observer sees initial-socket fixture edits',
  );
  for (const watch of watches) assert.ok(latest(watch).editCapabilities?.includes('translate-parts'));
  await openPanel(a, 'inspector');
  await a.locator('#grid-snap').selectOption('0');
  await a.locator('#mechanical-snap').uncheck();
  return [driver, gear, spare];
}
