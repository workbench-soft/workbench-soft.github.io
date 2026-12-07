import { describe, expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { v2Layer } from './document-v2-fixture';

describe('Paint v3 session peer admission', () => {
  it('publishes a durable peer update without echoing it and rejects a stale local preview', async () => {
    const f = await v3SessionServiceFixture();
    const session = await openRoomV3Session(f.options);
    await session.connect();
    f.peerEdit();
    await vi.waitFor(() => expect(session.status().revision).toBe(2));
    const publish = vi.mocked(f.options.publish);
    expect(publish.mock.calls.at(-1)?.[0].document.layers[0]?.colorCorrection).toEqual(f.local);
    expect(session.status().canUndo).toBe(false);
    await expect(
      session.edit({ epoch: 1, revision: 1, target: { kind: 'layer', layerId: v2Layer }, correction: null }),
    ).rejects.toMatchObject({ code: 'conflict' });
    expect(f.requests).toHaveLength(0);
    await session.close();
    f.doc.destroy();
  });
});
