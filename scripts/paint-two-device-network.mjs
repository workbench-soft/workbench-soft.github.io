import assert from 'node:assert/strict';
import { picture, same, saved, sharedText } from './paint-two-device-page.mjs';

/** The network of the phone goes away and comes back. No one taps anything. */
export async function healPhoneNetwork(owner, phone) {
  phone.connection(false);
  await phone.until(
    () => !document.querySelector('details.shared-project').textContent.includes('Connected'),
    'a room without connection',
  );
  await owner.draw([600, 300], [850, 300]);
  await saved(owner);
  await phone.wait(3000);
  assert.doesNotMatch(await sharedText(phone), /Connected/, 'the network is really away');
  phone.connection(true);
  await saved(phone);
  await same(owner, phone, 'after the outage');
}

/** The change of the phone gets lost on its way, the PC goes on, and then the tab on the phone dies. */
export async function surviveLostChange(owner, phone) {
  phone.loseNextChange();
  await phone.draw([150, 420], [450, 420]);
  await phone.until(
    () => /1 local change awaiting/.test(document.querySelector('details.shared-project').textContent),
    'one unsent change',
  );
  const unsent = await picture(phone);
  await owner.draw([600, 420], [850, 420]);
  await saved(owner);
  const without = await picture(owner);
  await phone.kill();
  phone.connection(true);
  await phone.load();
  await saved(phone);
  const both = await same(owner, phone, 'after the lost change');
  assert.ok(![unsent, without].includes(both), 'both strokes are in the picture');
  return both;
}
