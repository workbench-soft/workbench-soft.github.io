import { describe, expect, it } from 'vitest';
import { compositionHistoryFixture } from './color-correction-composition-history-fixture';
import { stack } from './color-correction-composition-project-fixture';

describe('P25 composition adjustment document history', () => {
  it('commits once and restores exact adjustment metadata through existing undo and redo', async () => {
    const f = compositionHistoryFixture();
    const before = f.state;
    const draft = stack();
    expect(await f.open().apply(draft)).toBe(true);
    expect(f.history.past).toEqual([before]);
    expect(f.state.layers).toBe(before.layers);
    draft.records[0].recipe.values.exposure = 3;
    expect(f.state.compositionCorrection).toEqual(stack());
    f.undo();
    expect(f.state).toBe(before);
    expect(f.state.compositionCorrection).toBeUndefined();
    f.redo();
    expect(f.state.compositionCorrection).toEqual(stack());
    expect(f.state.layers[0].canvas).toBe(f.canvas);
    expect(f.commit).toHaveBeenCalledOnce();
  });

  it('skips identical settings and remembers removal as one undoable edit', async () => {
    const f = compositionHistoryFixture();
    await f.open().apply(stack());
    expect(await f.open().apply(stack())).toBe(false);
    expect(f.prepare).toHaveBeenCalledOnce();
    expect(f.commit).toHaveBeenCalledOnce();
    expect(await f.open().apply()).toBe(true);
    expect(f.state.compositionCorrection).toBeUndefined();
    f.undo();
    expect(f.state.compositionCorrection).toEqual(stack());
    expect(f.history.past).toHaveLength(1);
  });

  it('rejects duplicate Apply and cancellation during an outstanding render', async () => {
    const f = compositionHistoryFixture();
    let release!: () => void;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    const session = f.open(async (next, guard) => {
      await wait;
      guard();
      return next.compositionCorrection;
    });
    const pending = session.apply(stack());
    await expect(session.apply(stack())).rejects.toThrow('Correction session busy.');
    session.cancel();
    release();
    await expect(pending).rejects.toThrow('Correction session closed.');
    expect(f.commit).not.toHaveBeenCalled();
    expect(f.history.canUndo).toBe(false);
  });

  it('rejects a stale revision even when the renderer completes', async () => {
    const f = compositionHistoryFixture();
    const session = f.open(async (next) => {
      f.invalidate();
      return next.compositionCorrection;
    });
    await expect(session.apply(stack())).rejects.toThrow('Correction target changed.');
    expect(f.commit).not.toHaveBeenCalled();
    expect(f.history.canUndo).toBe(false);
  });

  it('keeps the original state after preparation fails and allows a safe retry', async () => {
    const f = compositionHistoryFixture();
    const before = f.state;
    let fail = true;
    const session = f.open(async (next) => {
      if (fail) throw new Error('Renderer failed.');
      return next.compositionCorrection;
    });
    await expect(session.apply(stack())).rejects.toThrow('Renderer failed.');
    expect(f.state).toBe(before);
    expect(f.history.canUndo).toBe(false);
    fail = false;
    expect(await session.apply(stack())).toBe(true);
    expect(f.commit).toHaveBeenCalledOnce();
  });

  it('rejects masks before preparation or history publication', async () => {
    const f = compositionHistoryFixture();
    const draft = stack();
    draft.records[0].mask = { format: 'alpha8', x: 0, y: 0, width: 1, height: 1, data: 'gA==' };
    await expect(f.open().apply(draft)).rejects.toThrow('Composition corrections cannot contain selection masks.');
    expect(f.prepare).not.toHaveBeenCalled();
    expect(f.commit).not.toHaveBeenCalled();
  });
});
