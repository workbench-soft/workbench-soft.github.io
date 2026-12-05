import { describe, expect, it } from 'vitest';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { historyEnvelope } from './machine-history-fixture.ts';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, RUN_PEER } from './machine-run-control-fixture.ts';

const design: Blueprint = {
  parts: ['a', 'b', 'c'].map((id, i) => ({ id, kind: 'ball', x: 100 + i * 80, y: 100, a: 0 })),
  links: [{ id: 'spring', from: 'a', to: 'b', length: 80 }],
};
const base = design.parts[0];
const edits: Command[] = [
  { t: 'edit', base, part: { ...base, x: base.x + 10 } },
  { t: 'put', part: { ...base, id: 'new', x: 500 } },
  { t: 'delete', id: base.id },
  { t: 'link', from: 'b', to: 'c' },
  { t: 'unlink', id: 'spring' },
  { t: 'disconnect', id: base.id },
];

describe('Blueprint edits require an explicit Reset after stepping', () => {
  it.each(edits)('rejects stale $t through durable and legacy paths without resetting the peer run', async (edit) => {
    const { session, storage } = await runRoom(structuredClone(design));
    expect(applyEdit(structuredClone(design), -1, edit)).toBe(true);
    const stale = historyEnvelope(session, edit);
    expect(await session.runCommand(runEnvelope(session), RUN_PEER, runHooks)).toMatchObject({
      t: 'run-ack',
      tick: 1,
    });
    const record = structuredClone(session.record),
      live = structuredClone(session.sim.live),
      timing = session.sim.clock.timing(),
      persisted = structuredClone(storage.values),
      writes = storage.writes;
    expect(await session.versionedEdit(stale, RUN_ACTOR)).toMatchObject({ t: 'edit-reject', reason: 'invalid' });
    expect(await session.edit(edit)).toBe(false);
    expect(session.record).toEqual(record);
    expect(session.sim.live).toEqual(live);
    expect(session.sim.clock.timing()).toEqual(timing);
    expect(session.sim.phase).toBe('paused');
    expect(session.sim.clock.tick).toBe(1);
    expect(session.controls.revision).toBe(1);
    expect(storage.values).toEqual(persisted);
    expect(storage.writes).toBe(writes);
    await session.transport({ t: 'reset' }, runHooks, RUN_ACTOR);
    expect(await session.versionedEdit(historyEnvelope(session, edit), RUN_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(session.sim.phase).toBe('edit');
  });

  it('still replays a committed edit receipt while paused without applying the design twice', async () => {
    const { session, storage } = await runRoom(structuredClone(design));
    const original = historyEnvelope(session, edits[1]),
      ack = await session.versionedEdit(original, RUN_ACTOR);
    expect(ack.t).toBe('edit-ack');
    await session.runCommand(runEnvelope(session), RUN_PEER, runHooks);
    const record = structuredClone(session.record),
      live = structuredClone(session.sim.live),
      writes = storage.writes;
    expect(await session.versionedEdit(original, RUN_ACTOR)).toEqual(ack);
    expect(session.record).toEqual(record);
    expect(session.sim.live).toEqual(live);
    expect(session.sim.phase).toBe('paused');
    expect(storage.writes).toBe(writes);
  });
});
