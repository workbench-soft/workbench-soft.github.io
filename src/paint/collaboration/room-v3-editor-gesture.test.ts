import { expect, it, vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { v2Layer } from './document-v2-fixture';
import type { SharedEditorCommands, SharedEditorPort } from './editor-port';
import { connectRoomV3Editor } from './room-v3-editor-connection';
import { paintedPatch } from './room-v3-queue-fixture';
import { peerLock, peerStroke } from './room-v3-peer-stroke-fixture';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';

async function drawnRoom() {
  const f = await v3SessionServiceFixture();
  const target = new EventTarget();
  const replace = vi.fn(async (_projection: { document: { layers: readonly { pixels: Uint8ClampedArray }[] } }) => {});
  let commands!: SharedEditorCommands;
  let busy = false;
  const attachV3: NonNullable<SharedEditorPort['attachV3']> = async (_projection, next) => {
    commands = next;
    return { replace, refresh: () => {}, detach: () => {} };
  };
  const port = { rasterV3: true, busy: () => busy, exportProject: () => {}, attachV3 };
  registerPaintPort(target, 'collaboration-editor', port);
  const connection = await connectRoomV3Editor({ ...f.options, target, onError: () => {} });
  const shown = () =>
    Array.from({ length: 8 }, (_, i) => replace.mock.calls.at(-1)![0].document.layers[0]!.pixels[i * 4]);
  return { ...f, connection, commands, replace, shown, hold: (down: boolean) => void (busy = down) };
}

it('lets a stroke end before a peer change shows, and keeps both', async () => {
  const f = await drawnRoom();
  const stamp = f.commands.raster!.capture(v2Layer)!;
  f.hold(true);
  peerStroke(f, 5, 77, 80);
  await new Promise((resolve) => setTimeout(resolve, 120));
  expect(f.replace, 'The surface stays still under the stroke').not.toHaveBeenCalled();
  f.hold(false);
  await f.commands.raster!.commit({ ...stamp, patch: paintedPatch(0, 10) });
  await vi.waitFor(() => expect(f.connection.session.status()).toMatchObject({ phase: 'ready', waiting: 0 }));
  expect(f.shown()).toEqual([10, 128, 128, 128, 128, 77, 128, 128]);
  expect(f.connection.session.status().rejected).toBe(false);
  await f.connection.leave();
});

it('does not wait for other work after a stroke that changed no pixels', async () => {
  const f = await drawnRoom();
  expect(f.commands.raster!.capture(v2Layer)).not.toBeNull();
  expect(f.commands.correction!.capture()).not.toBeNull();
  f.hold(true);
  peerStroke(f, 5, 77, 80);
  await vi.waitFor(() => expect(f.replace).toHaveBeenCalledOnce());
  await f.connection.leave();
});

it('ends the stroke at once when a peer locks its layer', async () => {
  const f = await drawnRoom();
  expect(f.commands.raster!.capture(v2Layer)).not.toBeNull();
  f.hold(true);
  peerLock(f, 90);
  await vi.waitFor(() => expect(f.replace).toHaveBeenCalledOnce());
  await f.connection.leave();
});
