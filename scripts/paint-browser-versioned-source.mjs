import assert from 'node:assert/strict';
import { waitForBrowser } from './paint-browser-wait.mjs';

export async function source(page) {
  await waitForBrowser(
    page,
    async () => {
      try {
        window.paintVersionedSource = await window.paintAuthorized.source();
        return true;
      } catch {
        return false;
      }
    },
    undefined,
    { label: 'Available shared source' },
  );
  return page.evaluate(() => window.paintVersionedSource);
}
export const snapshot = (page, which) => page.evaluate((value) => window.paintAuthorized.document(value), which);

export async function sameSource(first, second) {
  const a = await source(first),
    { epoch, revision } = await snapshot(first, 'confirmed');
  // A peer's saved revision can precede an incoming update's asset staging.
  try {
    await waitForBrowser(
      second,
      async ({ expected, epoch, revision }) => {
        const canonical = (value) =>
          JSON.stringify(value, (_key, item) =>
            item && typeof item === 'object' && !Array.isArray(item)
              ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
              : item,
          );
        try {
          const current = await window.paintAuthorized.document('confirmed');
          window.paintVersionedSourceCheckpoint = { epoch: current.epoch, revision: current.revision };
          window.paintVersionedSource = await window.paintAuthorized.source();
          return (
            current.epoch === epoch &&
            current.revision >= revision &&
            canonical(window.paintVersionedSource) === canonical(expected)
          );
        } catch {
          return false;
        }
      },
      { expected: a, epoch, revision },
      { label: 'Confirmed peer source convergence' },
    );
  } catch (error) {
    const last = await second.evaluate(() => ({
      source: window.paintVersionedSource,
      checkpoint: window.paintVersionedSourceCheckpoint,
    }));
    assert.deepEqual(
      { source: last.source, epoch: last.checkpoint?.epoch, received: last.checkpoint?.revision >= revision },
      { source: a, epoch, received: true },
      `Peer source did not converge by the deadline: expected revision >= ${revision}, last ${last.checkpoint?.revision}`,
    );
    throw error;
  }
  const b = await second.evaluate(() => window.paintVersionedSource);
  assert.deepEqual(b, a, 'Pixels, stable layer order and editable metadata match on independent engines');
  return a;
}
