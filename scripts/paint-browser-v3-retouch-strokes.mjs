import assert from 'node:assert/strict';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { rowNamed } from './paint-browser-collaboration-layer-utils.mjs';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { chooseRetouch, watchCommits } from './paint-browser-v3-retouch-guards.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';

/** Picks a source area through Set anchor, as a touch user would. */
export async function chooseSource(page, at = { x: 48, y: 24 }) {
  await page.locator('#sample').click();
  await drag(page, at, at);
  assert.match(await page.locator('#status').textContent(), /Source set/);
  await page.locator('#cloneAnchor').waitFor({ state: 'visible' });
}

// Healing and Clone Stamp repair a blemish. The other tools get a place of their own.
const strokes = [
  { tool: 'smudge', at: { x: 29, y: 24 } },
  { tool: 'spotHealing', at: { x: 68, y: 24 } },
  { tool: 'healing', at: { x: 28, y: 42 }, source: true },
  { tool: 'smoothing', at: { x: 10, y: 12 } },
  { tool: 'dodge', at: { x: 84, y: 12 } },
  { tool: 'burn', at: { x: 84, y: 40 } },
  { tool: 'clone', at: { x: 12, y: 40 }, source: true, amount: 'opacity' },
];

/** Paints one stroke with each retouch tool and returns the number of strokes. */
export async function paintEveryRetouchTool(page) {
  const commits = watchCommits(page);
  await rowNamed(page, retouchLayers.target).locator('.layer-select').click();
  for (const { tool, at, source, amount } of strokes) {
    const before = await digest(page);
    await chooseRetouch(page, tool, { strength: 100, amount });
    if (source) await chooseSource(page);
    await drag(page, at, { x: at.x + 5, y: at.y });
    await waitRoomPixels(page, before, { changed: true });
    await waitRoomSaved(page);
  }
  assert.equal(commits.length, strokes.length, 'Each stroke sends one write');
  return strokes.length;
}
