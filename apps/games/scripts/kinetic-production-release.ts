import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export async function verifyProductionRelease(sourceSha: string) {
  const url = `https://games.workbench-soft.com/games/kinetic/release.json?probe=${randomUUID()}`;
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200, 'Production release marker must be available');
  assert.deepEqual(await response.json(), { schemaVersion: 1, commit: sourceSha });
}
