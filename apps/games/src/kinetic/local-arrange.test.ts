import { describe, expect, it, vi } from 'vitest';
import { localGroupSetup } from './local-group-test-support.ts';
import { performArrangement } from './arrange-actions.ts';
import { arrangedParts } from '../shared/machine-arrange-geometry.ts';
import { selectionIds } from './selection-state.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<() => void>(), inspector: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
describe('Local arrangement durability', () => {
  it('persists one project revision and complete recoverable prior geometry without changing links or selection', async () => {
    const { s, db, draft, controller } = await localGroupSetup();
    const before = structuredClone(s.design),
      operation = { t: 'rotate' as const, angle: Math.PI / 2 };
    expect(performArrangement(s, operation)).toBe('Selection arrangement sent.');
    expect(s.design).toEqual(before);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    const saved = await db.read(draft.id);
    expect(saved?.revision).toBe(1);
    expect(saved?.backup.design.parts.slice(0, 2)).toEqual(arrangedParts(before.parts.slice(0, 2), operation));
    expect(saved?.backup.design.links).toEqual(before.links);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect((await db.history(draft.id)).map((entry) => entry.revision)).toEqual([0]);
    expect((await db.history(draft.id))[0].backup.design).toEqual(before);
    db.close();
  });
  it('retains the saved project and complete attempted arrangement when local storage fails', async () => {
    const { s, db, draft, controller } = await localGroupSetup(true);
    const before = structuredClone(s.design),
      operation = { t: 'rotate' as const, angle: 0.4 };
    performArrangement(s, operation);
    await vi.waitFor(() => expect(controller.busy).toBe(false));
    expect((await db.read(draft.id))?.backup.design).toEqual(before);
    expect(s.design).toEqual(before);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(controller.recovery?.design.parts.slice(0, 2)).toEqual(arrangedParts(before.parts.slice(0, 2), operation));
    db.close();
  });
});
