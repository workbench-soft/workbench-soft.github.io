import { describe, expect, it } from 'vitest';
import {
  decodeReplayDocument,
  parseReplayDocument,
  validateReplayDocument,
  REPLAY_DOCUMENT_BYTES,
} from './machine-replay-document.ts';
import { replayFixture, replayFinish } from './machine-replay-fixture.ts';

describe('portable bounded replay document', () => {
  it('round trips the canonical recipe without credentials or live runtime fields', async () => {
    const replay = await replayFixture();
    const parsed = parseReplayDocument(JSON.stringify({ ...replay, credentials: 'private', live: [1] }));
    expect(parsed).toEqual(replay);
    expect(await validateReplayDocument(parsed)).toEqual(replay);
    expect(parsed.blueprint.design.parts[1]).toMatchObject({ delayTicks: 6 });
  });
  it('rejects unsupported physics, seed and versions, invalid clocks and altered blueprints', async () => {
    const replay = await replayFixture();
    for (const patch of [{ engine: 'future' }, { seed: 1 }, { schemaVersion: 2 }, { format: 'backup' }])
      expect(() => decodeReplayDocument({ ...replay, ...patch })).toThrow('matching Kinetic physics');
    for (const patch of [{ schemaVersion: 1 }, { tick: 0 }, { tick: 7201 }, { controlRev: NaN }, { phase: 'running' }])
      expect(() => decodeReplayDocument({ ...replay, checkpoint: { ...replay.checkpoint, ...patch } })).toThrow(
        'Invalid replay clock',
      );
    replay.blueprint.design.parts[0].x++;
    await expect(validateReplayDocument(replay)).rejects.toThrow('blueprint or mission rules');
  });
  it('requires a present mission identity to match current mission rules and solver', async () => {
    const replay = await replayFixture(1, [], replayFinish, 0, true);
    for (const patch of [{ missionRevision: '0'.repeat(64) }, { solverVersion: 'kinetic-planck-old' }]) {
      const copy = structuredClone(replay);
      Object.assign(copy.blueprint.mission!, patch);
      await expect(validateReplayDocument(copy)).rejects.toThrow('mission identity');
    }
    delete replay.blueprint.mission;
    await expect(validateReplayDocument(replay)).resolves.toMatchObject({ checkpoint: { phase: 'victory' } });
  });
  it('validates ordered causal input targets and rejects inputs at or after a winning boundary', async () => {
    const replay = await replayFixture();
    const event = { tick: 4, partId: 'source', on: true };
    for (const events of [
      [{ ...event, partId: 'ball' }],
      [{ ...event, tick: 17 }],
      [event, { ...event, tick: 3 }],
      Array.from({ length: 257 }, () => event),
    ])
      expect(() =>
        decodeReplayDocument({ ...replay, checkpoint: { ...replay.checkpoint, switchEvents: events } }),
      ).toThrow(/Invalid replay (clock|input log)/);
    expect(() =>
      decodeReplayDocument({
        ...replay,
        checkpoint: {
          ...replay.checkpoint,
          phase: 'victory',
          switchEvents: [{ ...event, tick: replay.checkpoint.tick }],
        },
      }),
    ).toThrow('input log');
  });
  it('enforces the UTF-8 limit before parsing even when extra metadata would be ignored', async () => {
    const replay = await replayFixture();
    const raw = JSON.stringify({ ...replay, note: '界'.repeat(Math.ceil(REPLAY_DOCUMENT_BYTES / 3)) });
    expect(raw.length).toBeLessThan(REPLAY_DOCUMENT_BYTES);
    expect(() => parseReplayDocument(raw)).toThrow('256 KiB');
    expect(() => parseReplayDocument('{broken')).toThrow(/JSON|property/);
  });
});
