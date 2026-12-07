import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import type { Peer } from './machine-peer-access.ts';
import { parsePeerMessage } from './machine-peer-message.ts';

afterEach(() => vi.useRealTimers());
describe('independent read-only request quota', () => {
  it('allows viewers to inspect within their own burst quota while keeping design writes forbidden', async () => {
    vi.useFakeTimers();
    const { peers, viewer, editor, sent } = await inspectionRoom();
    const request = { t: 'inspect-subscribe', v: 1, requestId: crypto.randomUUID(), partId: 'ball' };
    for (let i = 0; i < 8; i++) expect(peers.parse(viewer, JSON.stringify(request))).toEqual(request);
    expect(peers.parse(viewer, JSON.stringify(request))).toBeUndefined();
    const peer = viewer.deserializeAttachment() as Peer;
    expect(peer.last).toBe(0);
    expect(peer.tokens).toBeUndefined();
    expect(peers.parse(viewer, JSON.stringify({ ...request, partId: null }))).toMatchObject({ partId: null });
    expect(peers.parse(viewer, JSON.stringify({ t: 'play' }))).toBeUndefined();
    expect(peers.parse(editor, JSON.stringify({ t: 'play' }))).toEqual({ t: 'play' });
    expect(sent.filter((item) => item.packet.t === 'inspection-error').map((item) => item.ws)).toEqual([viewer]);
  });
  it('allows one bounded replay capture every two seconds and rejects oversized or malformed read requests', async () => {
    vi.useFakeTimers();
    const { peers, viewer } = await inspectionRoom();
    const request = {
      t: 'replay-request',
      v: 1,
      requestId: crypto.randomUUID(),
      expectedRev: 5,
      expectedControlRev: 0,
    };
    expect(peers.parse(viewer, JSON.stringify(request))).toEqual(request);
    await vi.advanceTimersByTimeAsync(1999);
    expect(peers.parse(viewer, JSON.stringify(request))).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(peers.parse(viewer, JSON.stringify(request))).toEqual(request);
    expect(parsePeerMessage(JSON.stringify({ ...request, padding: 'x'.repeat(4096) }))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify({ ...request, expectedRev: -1 }))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify({ t: 'inspect-subscribe', partId: 'ball' }))).toBeUndefined();
  });
});
