import { describe, expect, it, vi } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { setup } from './local-editor-test-fixtures.ts';

const a = { id: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', kind: 'ball' as const, x: 100, y: 100, a: 0 };
const b = { ...a, id: 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb', x: 124, y: 124 };
const fragment = {
  parts: [a, b],
  links: [{ id: 'cccccccc-cccc-4ccc-cccc-cccccccccccc', from: a.id, to: b.id, length: 40 }],
};
const insert = { t: 'insert-fragment', fragment };

describe('Local fragment transaction confirmation', () => {
  it('confirms only after the whole fragment is persisted and the displayed revision finishes applying', async () => {
    const { db, draft, controller, hooks, factory } = await setup();
    let release!: () => void;
    hooks.apply.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    try {
      expect(controller.submit(insert)).toBe(true);
      expect(hooks.settled).not.toHaveBeenCalled();
      await vi.waitFor(() => expect(hooks.apply).toHaveBeenCalledOnce());
      expect((await db.read(draft.id))?.backup.design).toEqual(fragment);
      expect(hooks.settled).not.toHaveBeenCalled();
      expect(controller.blocked).toBe(true);
      release();
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect(hooks.settled).toHaveBeenCalledExactlyOnceWith(insert, true);
      const remove = { t: 'delete-parts', bases: fragment.parts };
      expect(controller.submit(remove)).toBe(true);
      await vi.waitFor(() => expect(hooks.settled).toHaveBeenCalledTimes(2));
      expect(hooks.settled).toHaveBeenLastCalledWith(remove, true);
      const reopened = await openLocalDrafts(factory);
      expect((await reopened.read(draft.id))?.backup.design).toEqual({ parts: [], links: [] });
      expect((await reopened.read(draft.id))?.revision).toBe(2);
      expect((await reopened.history(draft.id)).some((entry) => entry.backup.design.links.length === 1)).toBe(true);
      reopened.close();
    } finally {
      release?.();
      db.close();
    }
  });

  it('preserves a concurrent attempt separately and does not confirm insertion into the current project', async () => {
    const { db, draft, controller, hooks } = await setup();
    try {
      await db.edit(draft.id, 0, { t: 'put', part: { ...a, id: 'other-tab' } });
      expect(controller.submit(insert)).toBe(true);
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect(hooks.settled).toHaveBeenCalledExactlyOnceWith(insert, false);
      expect(controller.draft.backup.design.parts.map(({ id }) => id)).toEqual(['other-tab']);
      const recovered = (await db.list()).find((entry) => entry.id !== draft.id);
      expect(recovered?.backup.design).toEqual(fragment);
      expect(hooks.status).toHaveBeenLastCalledWith('local-conflict-saved');
    } finally {
      db.close();
    }
  });

  it('does not confirm a changed selection when applying the saved scene fails', async () => {
    const { db, draft, controller, hooks } = await setup();
    hooks.apply.mockImplementationOnce(() => {
      throw new Error('Renderer unavailable');
    });
    try {
      expect(controller.submit(insert)).toBe(true);
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect((await db.read(draft.id))?.backup.design).toEqual(fragment);
      expect(hooks.settled).not.toHaveBeenCalled();
      expect(hooks.notice).toHaveBeenCalledWith(expect.stringContaining('could not be displayed'));
    } finally {
      db.close();
    }
  });
});
