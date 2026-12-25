import { expect, vi } from 'vitest';
import { v2Layer } from './document-v2-fixture';
import { readDocumentV3 } from './document-v3-read';
import type { TestRoomSocket } from './room-session-socket-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { peerStroke } from './room-v3-peer-stroke-fixture';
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
  let down = false,
    dropCommit = false;
  let beforeCommit: () => boolean | void = () => {};
  const options = {
    ...f.options,
    events,
    fetch: async (...request: Parameters<typeof globalThis.fetch>) => {
      if (down) throw new TypeError('Failed to fetch');
      if (String(request[0]).endsWith('/commits')) {
        if (dropCommit) down = true;
        if (down) throw new TypeError('Failed to fetch');
        const again = beforeCommit;
        beforeCommit = () => {};
        if (again()) beforeCommit = again;
      }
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
    back: () => void (down = dropCommit = false),
    /** The next commit is lost on its way, and the network goes with it. */
    drop: () => void (dropCommit = true),
    /** Runs right before the next commit reaches the service, and again while it returns true. */
    beforeCommit: (run: typeof beforeCommit) => void (beforeCommit = run),
    async online() {
      down = dropCommit = false;
      events.dispatchEvent(new Event('online'));
      await phase('ready');
    },
    /** The same as a killed tab: only what the journal holds comes back. */
    async reopen() {
      await session.close();
      down = dropCommit = false;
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
    peer: (start: number, value: number, id = 80) => peerStroke(f, start, value, id),
    pixels() {
      const { layers } = vi.mocked(f.options.publish).mock.calls.at(-1)![0].document;
      return Array.from({ length: 8 }, (_, index) => layers.find(({ id }) => id === v2Layer)!.pixels[index * 4]);
    },
    operations: () => readDocumentV3(f.doc).raster.operations,
  };
}
