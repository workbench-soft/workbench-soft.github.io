import { expect, it, vi } from 'vitest';
import { v2Layer } from './document-v2-fixture';
import { createV3EditorCommands } from './room-v3-editor-commands';
import { v3EditorStatus } from './room-v3-editor-status';
import { paintedPatch } from './room-v3-queue-fixture';
import { lostNetwork } from './room-v3-session-network-fixture';

it('keeps the drawing tools without a connection and refuses the others with the known reason', async () => {
  const f = await lostNetwork();
  const failed = vi.fn();
  const commands = createV3EditorCommands({
    session: () => f.session,
    role: () => 'editor',
    epoch: 1,
    busy: () => false,
    failed,
    resize: true,
    layers: () => [],
    restore: async () => {},
    rasterTarget: () => true,
  });
  const allowed = (tool: string) => commands.access(tool).allowed;
  await f.cut();
  expect(['brush', 'eraser', 'fill', 'smudge', 'clone', 'hand'].every(allowed)).toBe(true);
  for (const tool of ['text', 'transform', 'inpaint', 'upscale', 'smart'])
    expect(commands.access(tool)).toEqual({
      allowed: false,
      reason: 'This tool is unavailable in the current shared room or connection state.',
    });
  expect([commands.correction!.capture(), commands.document!.access('add').allowed]).toEqual([null, false]);
  expect(commands.layers!.access().allowed).toBe(false);
  const stamp = commands.raster!.capture(v2Layer)!;
  const saved = commands.raster!.commit({ ...stamp, patch: paintedPatch(0, 10) });
  expect(commands.raster!.capture(v2Layer), 'The next stroke waits for the local save').toBeNull();
  expect(v3EditorStatus(f.session.status(), f.state(1))).toMatchObject({ localReady: false, pendingOperations: 1 });
  expect(await saved).toBe('queued');
  expect(commands.raster!.capture(v2Layer)).toEqual(stamp);
  expect(v3EditorStatus(f.session.status(), f.state(1))).toMatchObject({
    connection: 'offline',
    pendingOperations: 1,
    durable: false,
    error: null,
  });
  await f.session.close();
});
