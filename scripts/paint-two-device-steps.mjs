import assert from 'node:assert/strict';
import { closed, consent, fill, picture, press, same, saved, sharedText } from './paint-two-device-page.mjs';

export async function shareFrom(owner) {
  await press(owner, 'Share');
  await fill(owner, 'Shared project name', 'Two device check');
  await fill(owner, 'Display name', 'PC');
  await consent(owner);
  await press(owner, 'Upload and create');
  await saved(owner);
  await press(owner, 'Manage sharing');
  const links = {};
  for (const [role, label] of Object.entries({ editor: 'Editor', viewer: 'Viewer' })) {
    await press(owner, `Create ${role} invitation`);
    const read = (name) =>
      [...document.querySelectorAll('[role=dialog] input')].find((input) =>
        [input.getAttribute('aria-label'), input.labels?.[0]?.textContent.trim()].includes(`${name} invitation link`),
      )?.value;
    await owner.until(read, `the ${role} link`, label);
    links[role] = await owner.evaluate(read, label);
  }
  await press(owner, 'Close');
  await closed(owner);
  return links;
}

export async function join(device, link, name) {
  await press(device, 'Join');
  await fill(device, 'Invitation link', link);
  await fill(device, 'Display name', name);
  await press(device, 'Join project');
  await closed(device);
  await saved(device);
}

/** Both draw, the PC corrects the color, and each Undo takes back only the step of its own author. */
export async function editTogether(owner, phone) {
  const shared = await same(owner, phone, 'after joining');
  await phone.draw([150, 150], [450, 150]);
  await saved(phone);
  const finger = await same(owner, phone, 'after the finger');
  assert.notEqual(finger, shared, 'the finger draws');
  await press(owner, 'Color correction');
  await fill(owner, 'Exposure (EV) — Value', 0.5);
  await press(owner, 'Apply');
  await closed(owner);
  await saved(owner);
  const corrected = await same(owner, phone, 'after the correction');
  assert.notEqual(corrected, finger, 'the correction changes the picture');
  await phone.history('undo');
  await saved(phone);
  const undone = await same(owner, phone, 'after Undo on the phone');
  assert.ok(![finger, corrected, shared].includes(undone), 'Undo on the phone keeps the correction of the PC');
  await phone.history('redo');
  await saved(phone);
  assert.equal(await same(owner, phone, 'after Redo on the phone'), corrected);
  return corrected;
}

export async function replaceVersion(device, action, confirmation) {
  await press(device, 'Project versions');
  await press(device, action);
  await press(device, confirmation);
  await closed(device);
  await saved(device);
}

/** A checkpoint or a restore pauses the other device until its person opens the current version. */
export async function openCurrent(device) {
  await device.until(
    () => document.querySelector('details.shared-project').textContent.includes('Editing is paused.'),
    'the pause after a new version',
  );
  await press(device, 'Reconnect');
  await saved(device);
}

export async function assertViewer(device) {
  assert.match(await sharedText(device), /View only/, 'the viewer link gives no editing');
  const before = await picture(device);
  await device.draw([100, 500], [800, 500]);
  assert.equal(await picture(device), before, 'a viewer changes no pixel');
}
