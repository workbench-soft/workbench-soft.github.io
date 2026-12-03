import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recoveryFixture } from './recovery-fixture';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Paint local recovery', () => {
  it('keeps the first checkpoint timer during continuous edits', () => {
    const { edit } = recoveryFixture();
    edit();
    edit();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('writes editable layers once per checkpoint and retains original and history', async () => {
    const { autosave, edit, put, blob } = recoveryFixture();
    edit();
    await autosave.flush();
    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][0]).toMatchObject({
      id: 'this-tab',
      project: {
        format: 'workbench-paint',
        version: 1,
        width: 3,
        height: 2,
        active: 0,
        layers: [{ name: 'Ink', opacity: 0.5, png: blob }],
      },
      baseline: { layers: [{ png: blob }] },
    });
    expect(put.mock.calls[0][0].project.layers[0]).not.toHaveProperty('canvas');
    expect(put.mock.calls[0][0].undo).toHaveLength(1);
    await autosave.flush();
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('persists redo after undo returns to the original revision', async () => {
    const { autosave, edit, undo, put } = recoveryFixture();
    edit();
    await autosave.flush();
    undo();
    await autosave.flush();
    expect(put.mock.calls[1][0].undo).toHaveLength(0);
    expect(put.mock.calls[1][0].redo).toHaveLength(1);
  });

  it('reuses compressed pixels for metadata edits and encodes new canvases', async () => {
    const { autosave, edit, metadata, pixels, put, encode, blob } = recoveryFixture();
    edit();
    await autosave.flush();
    metadata(0.25);
    await autosave.flush();
    expect(encode).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[1][0].project.layers[0]).toMatchObject({ opacity: 0.25, png: blob });
    pixels();
    await autosave.flush();
    expect(encode).toHaveBeenCalledTimes(2);
  });

  it('does not commit stale encoding after replacing the document', async () => {
    const { autosave, edit, switchDocument, put, release, encodingStarted } = recoveryFixture(true);
    edit();
    const pending = autosave.flush();
    await encodingStarted;
    switchDocument();
    release();
    expect(await pending).toBe(false);
    expect(put).not.toHaveBeenCalled();
  });

  it('does not persist edited pixels after the user disables recovery', async () => {
    const { autosave, edit, context, put, release, encodingStarted } = recoveryFixture(true);
    edit();
    const pending = autosave.flush();
    await encodingStarted;
    context.enabled = false;
    release();
    expect(await pending).toBe(false);
    expect(put).not.toHaveBeenCalled();
  });

  it('does not schedule redundant timers while a save is in flight', async () => {
    const { autosave, edit, put, release, encodingStarted } = recoveryFixture(true);
    edit();
    const pending = autosave.flush();
    await encodingStarted;
    edit();
    expect(vi.getTimerCount()).toBe(0);
    release();
    await pending;
    expect(vi.getTimerCount()).toBe(1);
    await vi.runAllTimersAsync();
    expect(put).toHaveBeenCalledTimes(2);
  });
});
