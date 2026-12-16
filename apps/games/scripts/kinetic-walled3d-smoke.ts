import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { aimCamera, makeCamera } from '../src/kinetic/spatial/views.ts';
import { toScreen } from '../src/kinetic/spatial/overlay-2d.ts';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { compileTunnel } from '../src/shared/machine-tunnel.ts';
import { WALLED3D_MISSIONS } from '../src/shared/walled3d/missions.ts';
import { closePanels, openPanel, paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { waitForPhase } from './kinetic-smoke-helpers.ts';
import { openAuthoredMission } from './kinetic-authored-room-fixture.ts';

const partIds = (page: Page) =>
  page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
// The editor opens a spatial mission on this target and scale, and builds on the floor.
const TARGET: [number, number, number] = [480, 500, 0];
const FLOOR_Y = 620;
const BUILD_STEP = 12;
const field = (page: Page, name: string) =>
  page
    .locator('#spatial-' + name)
    .inputValue()
    .then(Number);

// W17 CH05: Ceiling fan niche, a spatial tunnel with two ceiling niches. From the top
// view the player lifts the build plane to the niche, one click seats the fan in the
// niche before the dip, and the ball climbs the hill and settles in the cup.
export async function walled3dSmoke(page: Page) {
  const puzzle = WALLED3D_MISSIONS[1];
  const [fan] = puzzle.solution;
  const socket = compileTunnel(puzzle.level.tunnels![0], true).sockets[0];
  const slot = AUTHORED.indexOf(puzzle);
  assert.ok(slot >= 0 && puzzle.level.space === 'spatial' && socket, 'Registered spatial tunnel mission with a niche');
  await openAuthoredMission(page, authoredId(slot), puzzle.level.title);
  await page.waitForFunction(
    (title) => document.getElementById('objective-title')?.textContent === title,
    puzzle.level.title,
  );
  await page.locator('#spatial-view').selectOption('top');
  const goals = page.locator('#toggle-objective');
  if ((await goals.getAttribute('aria-expanded')) === 'true') await goals.click();
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + fan.kind + '"]').press('Enter');
  await closePanels(page);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // A fan stands on the build plane with its centre half its height above it.
  const lifts = Math.round((FLOOR_Y - socket.y - 39) / BUILD_STEP);
  for (let press = 0; press < lifts; press++) await page.keyboard.press('PageUp');
  await paint(page);
  const box = await page.locator('#board').boundingBox();
  assert.ok(box);
  const camera = makeCamera('top');
  aimCamera(camera, {
    view: 'top',
    width: box.width,
    height: box.height,
    scale: 0.8,
    target: TARGET,
    yaw: 0,
    pitch: 0,
  });
  const at = toScreen(camera, [socket.x, socket.y, socket.z ?? 0], box.width, box.height);
  const before = await partIds(page);
  await page.mouse.move(box.x + at.x - 8, box.y + at.y);
  await page.mouse.click(box.x + at.x, box.y + at.y);
  await page.waitForFunction((old) => document.querySelectorAll('#part-picker option').length > old, before.length);
  const id = (await partIds(page)).find((candidate) => !before.includes(candidate));
  assert.ok(id, 'The clicked fan joins the scene');
  await openPanel(page, 'inspector');
  await selectPart(page, id);
  // The server seats the fan in the niche: its pose is the socket's, not the click's.
  for (const [name, value] of [
    ['x', socket.x],
    ['y', socket.y],
    ['z', socket.z ?? 0],
  ] as const)
    assert.ok(Math.abs((await field(page, name)) - value) < 1, `The seated fan sits at the niche ${name}`);
  await page.locator('#save-status[data-status="saved"]').waitFor();
  await page.locator('#play').press('Enter');
  await page.locator('#victory').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#reset').press('Enter');
  await waitForPhase(page, 'EDIT');
  await page.locator('#spatial-view').selectOption('perspective');
  console.log(
    'W17_CH05_MISSION ' + JSON.stringify({ id: authoredId(slot), title: puzzle.level.title, socket: socket.id }),
  );
}
