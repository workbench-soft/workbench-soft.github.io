import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { verifyV3RetouchParity } from './paint-browser-v3-retouch-parity.mjs';
import { versionedHarness } from './paint-browser-versioned-harness.mjs';

// Picks a clean area through Set anchor, as a touch user would.
async function chooseSource(page, at = { x: 48, y: 24 }) {
  await page.locator('#sample').click();
  await drag(page, at, at);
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
  {
    name: 'Smoothing',
    tool: 'smoothing',
    // A dark grain of the skin texture, away from the blemish.
    at: { x: 34, y: 24 },
    check: (before, after) =>
      assert.ok(after[0] > before[0] && after[0] <= 170, 'The peer sees the grain move toward the skin tone'),
  },
  {
    name: 'Dodge',
    tool: 'dodge',
    check: (before, after) => assert.ok(after[0] > before[0], 'The peer sees a lighter area'),
  },
  {
    name: 'Burn',
    tool: 'burn',
    check: (before, after) => assert.ok(after[0] < before[0], 'The peer sees a darker area'),
  },
];

// Clone Stamp has Opacity, which starts at 1%, in place of Strength. A clear source area copies no pixels.
scenarios.push({
  name: 'Clone Stamp',
  tool: 'clone',
  settings: { amount: 'opacity' },
  source: chooseSource,
  async idle(page, stroke) {
    await chooseSource(page, { x: 28, y: 61 });
    await stroke();
  },
  check: repaired,
});

// A service accepts 10 new rooms an hour, so these rooms use a service of their own.
export async function verifyV3RetouchTools(browser, url) {
  const harness = await versionedHarness(browser, url, true);
  let tool = '';
  try {
    for (const scenario of scenarios) {
      tool = scenario.name;
      await verifyV3RetouchParity(harness, url, scenario);
    }
    assert.deepEqual(harness.errors, [], 'V3 retouching has no uncaught browser errors');
  } catch (error) {
    throw new Error(`V3 retouching failed on ${tool}: ${harness.errors.join('; ')}`, { cause: error });
  } finally {
    await harness.dispose();
  }
}
