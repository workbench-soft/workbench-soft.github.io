import { expect, it } from 'vitest';
import { getEditorStatus } from './editor-status';
import { openRejectedCopy } from './room-v3-rejected-copy-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { queuedStroke } from './room-v3-queue-fixture';

it('exports queued strokes from the cached copy and counts each of them', async () => {
  const f = await v3SessionServiceFixture();
  const session = await openRoomV3Session(f.options);
  await session.connect();
  await session.close();
  const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
  const journal = await openRoomV3Journal(identity, f.options.journalName);
  const base = (await journal.cachedCheckpoint(1))!.update;
  for (const index of [0, 1, 2]) await journal.addQueued(queuedStroke(index), base);
  journal.close();
  const copy = await openRejectedCopy(f);
  const [projection, commands] = copy.attachV3.mock.calls[0]!;
  for (const { layers } of [projection.raster, projection.document])
    expect([0, 1, 2, 3].map((index) => layers[0]!.pixels[index * 4])).toEqual([10, 11, 12, 128]);
  expect(commands.access('brush').allowed).toBe(false);
  expect(getEditorStatus(copy.target).getSnapshot()).toMatchObject({ role: 'viewer', pendingOperations: 3 });
  await copy.recovery.leave();
  copy.storage.close();
  f.doc.destroy();
});
