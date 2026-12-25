import assert from 'node:assert/strict';
import { firstCampaignFixture } from './kinetic-first-campaign-gesture.ts';
import { settle, type IphonePage } from './kinetic-ios-page.ts';

const { series, first, level, kind } = firstCampaignFixture();

/** What the editor shows: the parts on the board and the pose of the selected one. */
export const design = (page: IphonePage) =>
  page.device.read(() => {
    const picker = document.querySelector<HTMLSelectElement>('#part-picker');
    return {
      parts: Array.from(picker?.options ?? [], (option) => option.value).filter(Boolean),
      selected: picker?.value ?? '',
      x: Number(document.getElementById('pos-x')?.textContent),
      y: Number(document.getElementById('pos-y')?.textContent),
      angle: Number(document.querySelector<HTMLInputElement>('#precise-angle')?.value),
    };
  });

export const phaseIs = (page: IphonePage, phase: string) =>
  page.until('phase ' + phase, (want) => document.getElementById('mode')?.textContent === want, phase);

/** Open the first mission from the menu, in a room or, without a connection, as a local project. */
export async function launchMission(page: IphonePage, local: boolean) {
  if (local) await page.device.read(() => void Object.defineProperty(navigator, 'onLine', { get: () => false }));
  await page.tap('[data-menu-mode="campaigns"]');
  await page.tap(`[data-campaign-series="${series.id}"]`);
  await page.tap(`[data-campaign-path-next="${first.id}"]`);
  const status = local ? 'Local project' : 'Connected';
  await page.until(status, (want) => document.getElementById('status')?.textContent === want, status);
}

async function changed(page: IphonePage, label: string, act: () => Promise<void>) {
  const before = JSON.stringify(await design(page));
  await act();
  await settle();
  let after = await design(page);
  // A slow Mac can take longer than a phone to confirm an edit with the room.
  for (let wait = 0; wait < 10 && JSON.stringify(after) === before; wait++) {
    await settle();
    after = await design(page);
  }
  assert.notEqual(JSON.stringify(after), before, label + ' changes the machine');
  return after;
}

async function chooseRamp(page: IphonePage) {
  const choice = `.mission-part-choice[data-kind="${kind}"]`;
  // The panel stays in search mode after a search. The same button brings the mission parts back.
  if (!(await page.device.read((name) => document.querySelector(name)?.checkVisibility(), choice)))
    await page.tap('#expand-library');
  await page.tap(choice);
}

/** Place, move, rotate and undo in the first mission, all with touches on the glass. */
export async function editMission(page: IphonePage, name: string) {
  const start = await design(page);
  const [ball] = level.parts;
  const [goal] = level.goals;
  await page.tap('#toggle-library');
  await page.device.shot(name + '-parts');
  await chooseRamp(page);
  const target = await page.boardPoint({ x: (ball.x + goal.x) / 2, y: (ball.y + goal.y) / 2 });
  const placed = await changed(page, 'Placing', () => page.touch([target]));
  assert.equal(placed.parts.length, start.parts.length + 1, 'One part joins the board');
  assert.ok(!start.parts.includes(placed.selected), 'The new part is selected');
  await page.device.shot(name + '-placed');

  const from = await page.boardPoint(placed);
  const path = [from, { x: from.x + 14, y: from.y + 8 }, { x: from.x + 32, y: from.y + 18 }];
  const moved = await changed(page, 'Moving', () => page.touch(path));
  assert.ok(moved.x - placed.x > 10 && moved.y - placed.y > 5, 'The part follows the finger');
  assert.equal(moved.angle, placed.angle);
  await page.device.shot(name + '-moved');

  const turned = await changed(page, 'Rotating', () => page.tap('#part-context-rotate-right'));
  assert.notEqual(turned.angle, moved.angle, 'The part turns');
  for (const expected of [moved, placed])
    assert.deepEqual(await changed(page, 'Undo', () => page.tap('#history-undo')), expected, 'Undo restores the pose');
  const cleared = await changed(page, 'The last undo', () => page.tap('#history-undo'));
  assert.deepEqual(cleared.parts, start.parts, 'Undo returns to the mission start');
}

/** One part on the board and a slow run, so a run is still going when the other app opens. */
export async function prepareRun(page: IphonePage) {
  if ((await design(page)).parts.length === level.parts.length) {
    await page.tap('#toggle-library');
    await chooseRamp(page);
    await page.tap('#board');
  }
  await page.device.read(() => {
    const speed = document.querySelector<HTMLSelectElement>('#run-speed')!;
    speed.value = '0.25';
    speed.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle();
}
