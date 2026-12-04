import { describe, expect, it } from 'vitest';
import type { Link } from './machine.ts';
import { translationParts } from '../../worker/machine-translate-fixture.ts';
import { historyRoom, historyDo, historyUndo, HISTORY_PEER } from '../../worker/machine-history-fixture.ts';

describe('History preserves entity ordering and unrelated changes', () => {
  it('restores a middle part and interleaved incident links around unrelated peer additions', async () => {
    const parts = translationParts(4);
    const links: Link[] = [
      [0, 1],
      [2, 3],
      [1, 2],
    ].map(([from, to], i) => ({
      id: 'edge-' + i,
      from: parts[from].id,
      to: parts[to].id,
      length: 73,
    }));
    const { session } = await historyRoom({ parts, links });
    await historyDo(session, { t: 'delete', id: parts[1].id });
    const peer = { ...parts[3], id: 'peer-new', x: 450 };
    await historyDo(session, { t: 'put', part: peer }, HISTORY_PEER);
    await historyDo(session, { t: 'link', from: parts[3].id, to: peer.id }, HISTORY_PEER);
    const peerLink = structuredClone(session.record.design.links.at(-1));
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual({ parts: [...parts, peer], links: [...links, peerLink] });
  });

  it('keeps an edited entity in place after a peer restored an earlier index', async () => {
    const parts = translationParts(2);
    const { session } = await historyRoom({ parts, links: [] });
    await historyDo(session, { t: 'delete', id: parts[0].id }, HISTORY_PEER);
    const base = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base, part: { ...base, y: base.y + 20 } });
    expect(await historyUndo(session, HISTORY_PEER)).toMatchObject({ t: 'edit-ack' });
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual({ parts, links: [] });
  });
});
