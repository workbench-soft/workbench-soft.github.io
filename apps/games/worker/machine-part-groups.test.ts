import { describe, expect, it } from 'vitest';
import { arrangementParts } from '../src/shared/machine-arrange-fixture.ts';
import { historyRoom, historyEnvelope, historyRestart, HISTORY_ACTOR } from './machine-history-fixture.ts';
import { parsePeerMessage } from './machine-peer-message.ts';
import { roomState } from './machine-room-state.ts';

describe('Saved groups in shared rooms', () => {
  it('persists and broadcasts one edit, replays its receipt and restores group history after restart', async () => {
    const parts = arrangementParts();
    const group = { id: 'group', name: 'Drive', members: parts.slice(0, 2).map(({ id }) => id) };
    const { session, storage } = await historyRoom({ parts, links: [] });
    const envelope = historyEnvelope(session, { t: 'save-part-group', group });
    expect(parsePeerMessage(JSON.stringify(envelope))).toEqual(envelope);
    expect(parsePeerMessage(JSON.stringify(envelope.edit))).toBeUndefined();
    expect(await session.versionedEdit(envelope)).toMatchObject({ reason: 'invalid' });
    const ack = await session.versionedEdit(envelope, HISTORY_ACTOR);
    expect(ack).toMatchObject({ t: 'edit-ack', rev: envelope.expectedRev + 1 });
    expect(roomState(session.record, session.sim, 2).design.groups).toEqual([group]);
    const recovered = await historyRestart(storage);
    expect(await recovered.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(ack);
    const undo = historyEnvelope(recovered, { t: 'history-undo', id: envelope.commandId });
    expect(await recovered.versionedEdit(undo, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design.groups).toBeUndefined();
    const redo = historyEnvelope(recovered, { t: 'history-redo', id: envelope.commandId });
    expect(await recovered.versionedEdit(redo, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design.groups).toEqual([group]);
    const remove = historyEnvelope(recovered, { t: 'remove-part-group', id: group.id });
    expect(await recovered.versionedEdit(remove, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design).toEqual({ parts, links: [] });
  });
});
