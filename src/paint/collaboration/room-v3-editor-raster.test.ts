import { expect, it, vi } from 'vitest';
import { createV3EditorCommands } from './room-v3-editor-commands';
import { createV3EditorRasterTarget } from './room-v3-editor-raster-target';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { v2Layer } from './document-v2-fixture';
import type { SharedRole } from './editor-port';

it('keeps the selected raster tool while saving but denies stale, locked, projecting and viewer commands', async () => {
  const f = await v3SessionServiceFixture();
  const targets = createV3EditorRasterTarget();
  const session = await openRoomV3Session({
    ...f.options,
    publish: (projection, state) => targets.accept(projection, state),
  });
  let role: SharedRole = 'editor';
  const options = {
    session: () => session,
    role: () => role,
    epoch: 1,
    busy: () => false,
    failed: vi.fn(),
  };
  const legacy = createV3EditorCommands(options);
  const commands = createV3EditorCommands({ ...options, rasterTarget: targets.allowed });
  const input = {
    epoch: 1,
    revision: 1,
    layerId: v2Layer,
    patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(1, 2, 3, 255) }] },
  };
  try {
    await session.connect();
    expect(legacy.access('brush').allowed).toBe(false);
    expect(legacy.access('smudge').allowed).toBe(false);
    expect(commands.access('brush').allowed).toBe(true);
    expect(commands.access('smudge').allowed).toBe(true);
    expect(legacy.access('spotHealing').allowed).toBe(false);
    expect(commands.access('spotHealing').allowed).toBe(true);
    expect(legacy.access('healing').allowed).toBe(false);
    expect(commands.access('healing').allowed).toBe(true);
    for (const tool of ['smoothing', 'dodge', 'burn']) {
      expect(legacy.access(tool).allowed).toBe(false);
      expect(commands.access(tool).allowed).toBe(true);
    }
    expect(commands.access('clone').allowed).toBe(false);
    expect(commands.raster?.capture(v2Layer)).toMatchObject({ epoch: 1, revision: 1 });
    expect(commands.raster?.capture('unknown')).toBeNull();
    await targets.project(async () => {
      expect(commands.raster?.capture(v2Layer)).toBeNull();
    });
    const pending = commands.raster!.commit(input);
    expect(commands.access('brush').allowed).toBe(true);
    expect(commands.raster?.capture(v2Layer)).toBeNull();
    expect(await pending).toBe(true);
    await expect(commands.raster!.commit(input)).rejects.toMatchObject({ code: 'conflict' });
    role = 'viewer';
    expect(commands.access('brush').allowed).toBe(false);
    expect(commands.access('smudge').allowed).toBe(false);
    expect(commands.access('spotHealing').allowed).toBe(false);
    for (const tool of ['healing', 'smoothing', 'dodge', 'burn']) expect(commands.access(tool).allowed).toBe(false);
    expect(commands.raster?.capture(v2Layer)).toBeNull();
    expect(commands.access('hand').allowed).toBe(true);
    expect(f.requests).toHaveLength(1);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});
