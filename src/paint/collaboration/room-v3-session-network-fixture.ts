import { expect, vi } from 'vitest';
import * as Y from 'yjs';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { readDocumentV3 } from './document-v3-read';
import { encodeRoomBytes } from './room-bytes';
import type { TestRoomSocket } from './room-session-socket-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { paintedPatch } from './room-v3-queue-fixture';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';

/** A session whose network the test cuts and brings back. The peer stays connected. */
export async function lostNetwork() {
  const f = await v3SessionServiceFixture();
  const sockets: TestRoomSocket[] = [];
  const waits: { run: () => void; delay: number }[] = [];
  const events = new EventTarget();
  const { websocket, fetch } = f.options;
  let down = false;
  const options = {
    ...f.options,
    events,
    fetch: async (...request: Parameters<typeof globalThis.fetch>) => {
      if (down) throw new TypeError('Failed to fetch');
      return fetch!(...request);
    },
    websocket(url: string, protocols: string[]) {
      sockets.push(websocket!(url, protocols) as TestRoomSocket);
      return sockets.at(-1)!;
    },
    scheduler: {
      schedule: (run: () => void, delay: number) => waits.push({ run, delay }),
      cancel: (id: unknown) => void (waits[Number(id) - 1]!.run = () => {}),
    },
  };
  let session = await openRoomV3Session(options);
  await session.connect();
  const phase = (expected: string) => vi.waitFor(() => expect(session.status().phase).toBe(expected));
  const identity = { origin: options.origin!, room: options.credential.room, memberId: options.memberId };
  return {
    ...f,
    events,
    waits,
    phase,
    get session() {
      return session;
    },
    async cut() {
      down = true;
      sockets.at(-1)!.remoteClose();
      await phase('offline');
    },
    back: () => void (down = false),
    async online() {
      down = false;
      events.dispatchEvent(new Event('online'));
      await phase('ready');
    },
    /** The same as a killed tab: only what the journal holds comes back. */
    async reopen() {
      await session.close();
      down = false;
      session = await openRoomV3Session(options);
      await session.connect();
    },
    journal: () => openRoomV3Journal(identity, options.journalName),
    draw: (start: number, value: number) =>
      session.raster({
        epoch: 1,
        revision: session.status().revision!,
        layerId: v2Layer,
        patch: paintedPatch(start, value),
      }),
    peer(start: number, value: number, id = 80) {
      f.peerEdit((revision) => {
        const vector = Y.encodeStateVector(f.doc);
        const patch = paintedPatch(start, value);
        v2Operations(f.doc).push([{ id: v2Id(id), author: v2Peer, epoch: 1, layerId: v2Layer, kind: 'patch', patch }]);
        const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, vector));
        return { v: 1, type: 'update', id: v2Id(id + 1), epoch: 1, revision: revision + 1, durable: true, update };
      });
    },
    pixels() {
      const { layers } = vi.mocked(f.options.publish).mock.calls.at(-1)![0].document;
      return Array.from({ length: 8 }, (_, index) => layers.find(({ id }) => id === v2Layer)!.pixels[index * 4]);
    },
    operations: () => readDocumentV3(f.doc).raster.operations,
  };
}
