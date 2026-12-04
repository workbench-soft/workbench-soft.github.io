import { describe, expect, it } from 'vitest';
import type { Link, Part } from './machine.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyView,
  historyHooks,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';
import { translationParts } from '../../worker/machine-translate-fixture.ts';

describe('History restoration obeys current domain rules', () => {
  it('does not exceed the room part limit when an unrelated peer used the freed capacity', async () => {
    const { session } = await historyRoom({ parts: translationParts(240), links: [] });
    const part = session.record.design.parts[0];
    await historyDo(session, { t: 'delete', id: part.id });
    await historyDo(session, { t: 'put', part: { ...part, id: 'peer-part' } }, HISTORY_PEER);
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'limits' });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    expect(session.record.design.parts).toHaveLength(240);
    await historyDo(session, { t: 'delete', id: 'peer-part' }, HISTORY_PEER);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design.parts[0]).toEqual(part);
  });

  it('respects a mission inventory slot that another author now occupies', async () => {
    const { session } = await historyRoom();
    await session.transport({ t: 'level', level: -2 }, historyHooks);
    const part: Part = { id: 'my-hamster', kind: 'hamster', x: 400, y: 300, a: 0 };
    await historyDo(session, { t: 'put', part });
    await historyDo(session, { t: 'delete', id: part.id });
    await historyDo(session, { t: 'put', part: { ...part, id: 'peer-hamster' } }, HISTORY_PEER);
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'limits' });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    await historyDo(session, { t: 'delete', id: 'peer-hamster' }, HISTORY_PEER);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
  });

  it('rejects a restored wire that would close a cycle through disjoint peer endpoints', async () => {
    const parts: Part[] = ['a', 'b', 'c', 'd'].map((id, i) => ({
      id,
      kind: 'notGate',
      x: 100 + i * 100,
      y: 200,
      a: 0,
    }));
    const links: Link[] = [
      ['a', 'b'],
      ['b', 'c'],
      ['d', 'a'],
    ].map(([from, to], i) => ({ id: 'wire-' + i, from, to, type: 'wire', length: 0 }));
    const { session } = await historyRoom({ parts, links });
    await historyDo(session, { t: 'unlink', id: 'wire-0' });
    expect(await historyDo(session, { t: 'link', from: 'c', to: 'd' }, HISTORY_PEER)).toMatchObject({ t: 'edit-ack' });
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'limits' });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    const peerLink = session.record.design.links.find((link) => link.from === 'c' && link.to === 'd')!;
    await historyDo(session, { t: 'unlink', id: peerLink.id }, HISTORY_PEER);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design.links).toEqual(links);
  });

  it('retains named signal ports and a historical rest length rather than recomputing them', async () => {
    const parts: Part[] = [
      { id: 'source', kind: 'manualSwitch', x: 100, y: 200, a: 0 },
      { id: 'latch', kind: 'setResetLatch', x: 300, y: 200, a: 0 },
    ];
    const links: Link[] = [
      { id: 'reset-wire', from: 'source', to: 'latch', type: 'wire', targetPort: 'reset', length: 0 },
    ];
    const named = await historyRoom({ parts, links });
    await historyDo(named.session, { t: 'delete', id: 'source' });
    expect(await historyUndo(named.session)).toMatchObject({ t: 'edit-ack' });
    expect(named.session.record.design).toEqual({ parts, links });
    const { session } = await historyRoom();
    const base = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base, part: { ...base, x: base.x + 200 } });
    const before = structuredClone(session.record.design);
    await historyDo(session, { t: 'delete', id: base.id });
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual(before);
  });
});
