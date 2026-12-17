import { expect, it, vi } from 'vitest';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { backup, part, setup } from './local-editor-test-fixtures.ts';
import { historyModel } from './history-model.ts';

it('resets the current mission in one saved revision and restores the exact design with Undo', async () => {
  const initial = levelBlueprint(0);
  const { db, controller, draft, hooks } = await setup({
    ...backup(),
    level: 0,
    design: { ...initial, parts: [...initial.parts, part] },
  });
  try {
    expect(controller.submit({ t: 'reset-mission' })).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(await db.read(draft.id)).toMatchObject({
      revision: draft.revision + 1,
      backup: { level: 0, name: draft.backup.name, design: initial },
    });
    expect(hooks.settled).toHaveBeenCalledWith({ t: 'reset-mission' }, true);
    expect(controller.missionResetUndo).toBe(true);
    const id = controller.deletionUndoId!;
    const model = historyModel(
      { connected: true, phase: 'edit', localSend: () => true },
      'local-saved',
      undefined,
      id,
      true,
    );
    expect(model.undo).toMatchObject({ enabled: true, label: 'Undo: Reset mission' });
    expect(controller.undoDeletion(id)).toBe(true);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect(await db.read(draft.id)).toMatchObject({
      revision: draft.revision + 2,
      backup: { design: draft.backup.design, level: 0 },
    });
    expect(controller.deletionUndoId).toBeUndefined();
  } finally {
    db.close();
  }
});

it('cannot reset a free-build project', async () => {
  const { db, controller, draft } = await setup();
  try {
    expect(controller.submit({ t: 'reset-mission' })).toBe(false);
    expect(await db.read(draft.id)).toEqual(draft);
  } finally {
    db.close();
  }
});
