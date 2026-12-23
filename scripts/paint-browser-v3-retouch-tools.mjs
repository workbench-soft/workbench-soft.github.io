import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { verifyV3RetouchParity } from './paint-browser-v3-retouch-parity.mjs';

// Picks a clean area through Set anchor, as a touch user would.
async function chooseSource(page) {
  await page.locator('#sample').click();
  await drag(page, { x: 48, y: 24 }, { x: 48, y: 24 });
  assert.match(await page.locator('#status').textContent(), /Source set/);
  await page.locator('#cloneAnchor').waitFor({ state: 'visible' });
}

const repaired = (before, after) => assert.ok(after[0] > before[0] + 60, 'The peer sees the blemish repaired');

const scenarios = [
  {
    name: 'Spot Healing',
    tool: 'spotHealing',
    check: repaired,
  },
  { name: 'Healing Brush', tool: 'healing', source: chooseSource, check: repaired },
];

export async function verifyV3RetouchTools(harness, url) {
  for (const scenario of scenarios) await verifyV3RetouchParity(harness, url, scenario);
}
