import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Body } from '../src/shared/machine.ts';
import { replayRun } from '../src/shared/machine-replay.ts';
import type { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';

type State = Awaited<ReturnType<typeof waitForCreditPeer>>;
type Witness = { tick: number; live: Body[]; progress: number[]; signals: string[] };
const fields = ['x', 'y', 'a', 'vx', 'vy', 'spin'] as const;
const marker = 'KINETIC_TEST_LIVE_CHECKPOINT ';

async function witnessAt(file: string, tick: number): Promise<Witness> {
  const log = await readFile(file, 'utf8');
  for (const line of log.split('\n')) {
    const at = line.indexOf(marker);
    if (at < 0) continue;
    const start = line.indexOf('{', at + marker.length);
    const end = line.lastIndexOf('}');
    if (start < 0 || end < start) continue;
    const witness = JSON.parse(line.slice(start, end + 1)) as Witness;
    if (witness.tick === tick) return witness;
  }
  throw Error('No independently captured committed live checkpoint at tick ' + tick);
}

function differences(actual: Body[], expected: Body[], exact: boolean) {
  assert.equal(actual.length, expected.length);
  const maxima = { x: 0, y: 0, a: 0, vx: 0, vy: 0, spin: 0 };
  for (const [i, body] of actual.entries()) {
    const other = expected[i];
    assert.equal(body.id, other.id);
    assert.equal(body.kind, other.kind);
    for (const key of fields) {
      const delta = Math.abs(body[key] - other[key]);
      assert.ok(Number.isFinite(delta), 'Non-finite physics difference');
      maxima[key] = Math.max(maxima[key], delta);
      if (exact)
        assert.ok(
          delta <= 1e-6,
          `Live/restore mismatch: ${body.id}/${key} actual=${body[key]} expected=${other[key]} delta=${delta}`,
        );
    }
  }
  return maxima;
}

export async function verifyCheckpointWitness(state: State, file: string) {
  const tick = state.runControl.tick;
  const witness = await witnessAt(file, tick);
  const local = differences(state.live, witness.live, true);
  assert.deepEqual(state.progress, witness.progress);
  assert.deepEqual(state.signals, witness.signals);
  console.info('KINETIC_ACTIVE_CRASH_LIVE_EQUIVALENCE', JSON.stringify({ tick, ...local }));

  // Node uses a different JS runtime/module resolution. Keep its observed
  // differences visible; they are not the same-runtime recovery oracle.
  const crossRuntime = differences(state.live, replayRun(state.design, state.level, tick), false);
  console.info('KINETIC_ACTIVE_CRASH_CROSS_RUNTIME_DELTA', JSON.stringify({ tick, ...crossRuntime }));
}
