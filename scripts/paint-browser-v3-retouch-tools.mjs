import assert from 'node:assert/strict';
import { verifyV3RetouchParity } from './paint-browser-v3-retouch-parity.mjs';

const scenarios = [
  {
    name: 'Spot Healing',
    tool: 'spotHealing',
    check: (before, after) => assert.ok(after[0] > before[0] + 60, 'The peer sees the blemish repaired'),
  },
];

export async function verifyV3RetouchTools(harness, url) {
  for (const scenario of scenarios) await verifyV3RetouchParity(harness, url, scenario);
}
