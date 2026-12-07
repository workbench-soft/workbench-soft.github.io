import 'fake-indexeddb/auto';
import { vi } from 'vitest';
import { createRoomV3Api } from './room-v3-api';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { roomV3Fixture } from './room-v3-fixture';
import type { V3ShareSource } from './room-v3-membership-types';
import { TestRoomSocket } from './room-session-socket-fixture';
import { createV3MembershipTestService } from './room-v3-membership-service-fixture';

export async function v3MembershipFixture() {
  const f = await roomV3Fixture();
  f.doc.destroy();
  const key = 'paint:v3:membership:test:' + crypto.randomUUID();
  const storage = await openV3MembershipStorage(key);
  const service = createV3MembershipTestService();
  const source: V3ShareSource = {
    width: 4,
    height: 2,
    layers: [
      {
        name: 'Original',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        pixels: new Uint8ClampedArray(f.pixels),
        colorCorrection: f.local,
      },
    ],
    compositionCorrection: { version: 3, records: f.local.records.map(({ mask: _mask, ...rest }) => rest) },
  };

  const fetch = vi.fn(service.fetch);
  return {
    ...service,
    storage,
    source,
    fetch,
    api: createRoomV3Api({ fetch }),
    claim: vi.fn(async (_id: string) => {}),
    assertActive: () => {},
    identity: { name: 'Painter', color: '#3260cc' },
    journalName: key + ':journal',
    assetDatabase: key + ':assets',
    websocket() {
      const socket = new TestRoomSocket();
      socket.protocol = 'paint.v3';
      queueMicrotask(() => {
        socket.open();
        socket.receive(service.state());
      });
      return socket;
    },
  };
}
