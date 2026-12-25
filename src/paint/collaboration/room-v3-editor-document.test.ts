import { expect, it, vi } from 'vitest';
import { createV3DocumentEditorCommands } from './room-v3-editor-document';
import { v2Layer, v2LayerValue } from './document-v2-fixture';
import type { RoomV3Session } from './room-v3-session';

function setup(changes = {}) {
  const document = vi.fn(async (_input: unknown) => true);
  const restore = vi.fn(async () => {});
  const capture = vi.fn((): { epoch: number; revision: number } | null => ({ epoch: 1, revision: 4 }));
  const commands = createV3DocumentEditorCommands({
    session: () => ({ document }) as unknown as RoomV3Session,
    capture,
    layers: () => [v2LayerValue(changes)],
    restore,
  });
  return { commands, document, restore, capture };
}

it('commits against the revision it reserved and releases the reservation', async () => {
  const { commands, document, restore, capture } = setup();
  const ticket = commands.begin('delete');
  expect(commands.access('add').allowed).toBe(false);
  expect(() => commands.begin('add')).toThrow('Wait for shared changes');
  capture.mockReturnValue({ epoch: 1, revision: 5 });
  await expect(commands.commit(ticket, { remove: [v2Layer] })).resolves.toBe(true);
  expect(document).toHaveBeenCalledWith({ epoch: 1, revision: 4, kind: 'delete', edit: { remove: [v2Layer] } });
  expect(restore).not.toHaveBeenCalled();
  expect(commands.access('add').allowed).toBe(true);
  await expect(commands.commit(ticket, {})).rejects.toThrow('expired');
});

it('brings the confirmed document back after a refused edit', async () => {
  const { commands, document, restore, capture } = setup({ locked: true });
  await expect(commands.commit(commands.begin('delete'), { remove: [v2Layer] })).rejects.toThrow('Unlock the layer');
  expect(document).not.toHaveBeenCalled();
  document.mockRejectedValueOnce(new Error('offline'));
  await expect(commands.commit(commands.begin('add'), {})).rejects.toThrow('offline');
  expect(restore).toHaveBeenCalledTimes(2);
  capture.mockReturnValue(null);
  expect(() => commands.begin('add')).toThrow('Wait for shared changes');
});
