import assert from 'node:assert/strict';
import { expectedAffine, matchesAffine } from './paint-browser-soak-affine-oracle.mjs';
import { keys } from './paint-browser-soak-transform-fixture.mjs';
import { readCheckpoint } from './paint-browser-soak-transform-checkpoint.mjs';

export async function waitAffineCheckpoint(page, previous, count) {
  const deadline = Date.now() + 60_000;
  let checkpoint = null;
  while (Date.now() < deadline) {
    const next = await readCheckpoint(page);
    if (next?.updated > previous && matchesAffine(next.states.at(-1)?.matrix, expectedAffine(count))) {
      checkpoint = next;
      break;
    }
    await page.waitForTimeout(500);
  }
  assert.ok(checkpoint, 'Timed out waiting for durable affine command ' + count);
  assert.equal(checkpoint.undo, 3);
  assert.equal(checkpoint.redo, 0);
  const [baseline, ...states] = checkpoint.states;
  assert.equal(baseline.matrix, null);
  assert.equal(baseline.original, null);
  for (const [index, state] of states.entries()) {
    assert.ok(matchesAffine(state.matrix, expectedAffine(count - 3 + index)), JSON.stringify(state.matrix));
    assert.equal(state.original, baseline.pixels[1], 'shared immutable source');
    assert.equal(state.pixels[0], baseline.pixels[0], 'shared unchanged background');
  }
  for (const state of checkpoint.states) {
    assert.deepEqual(state.keys, keys);
    assert.equal(state.active, 1);
    assert.ok(state.pixels.every(Number.isInteger));
  }
  assert.equal(new Set(checkpoint.states.flatMap((state) => state.pixels)).size, 6, 'six unique full-size rasters');
  return checkpoint;
}
