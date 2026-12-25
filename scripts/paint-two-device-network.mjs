import assert from 'node:assert/strict';
import { picture, same, saved, sharedText } from './paint-two-device-page.mjs';

/** Without a connection each step waits on the device, and the room panel counts it. */
const waiting = (device, count) =>
  device.until(
    (wanted) => {
      const text = document.querySelector('details.shared-project').textContent;
      return (
        text.includes('storage is ready') && new RegExp('(?<!\\d)' + wanted + ' local changes? awaiting').test(text)
      );
    },
    `${count} waiting changes`,
    count,
  );

/** The network of the phone goes away, both people draw on, and it comes back. No one taps Reconnect. */
export async function healPhoneNetwork(owner, phone) {
  phone.connection(false);
  await phone.until(
    () => !document.querySelector('details.shared-project').textContent.includes('Connected'),
    'a room without connection',
  );
  await owner.draw([600, 300], [850, 300]);
  await saved(owner);
  const before = await picture(phone);
  await phone.draw([150, 300], [450, 300]);
  await waiting(phone, 1);
  const first = await picture(phone);
  assert.notEqual(first, before, 'the finger draws without a connection');
  await phone.draw([150, 340], [450, 340]);
  await waiting(phone, 2);
  assert.notEqual(await picture(phone), first, 'the second stroke shows too');
  await phone.history('undo');
  await waiting(phone, 3);
  assert.equal(await picture(phone), first, 'Undo without a connection takes back the second stroke');
  await phone.wait(3000);
  assert.doesNotMatch(await sharedText(phone), /Connected/, 'the network is really away');
  const peer = await picture(owner);
  phone.connection(true);
  await saved(phone);
  const joined = await same(owner, phone, 'after the outage');
  assert.ok(![first, peer].includes(joined), 'the strokes of both people are in the picture');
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
