import { describe, expect, it, vi } from 'vitest';
import { createAutosaveController } from './engine/autosave-controller';

function failureFixture() {
  const state = { revision: Symbol(), activeId: 1 };
  const context = { id: 'draft', generation: Symbol(), name: 'Paint', original: { ...state } };
  let rejectFirst!: (error: DOMException) => void;
  const write = vi
    .fn(async () => {})
    .mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectFirst = reject;
        }),
    );
  const onError = vi.fn();
  const controller = createAutosaveController({
    read: () => ({
      ...context,
      ...state,
      past: [],
      next: [],
      ready: true,
      enabled: true,
      gesture: null,
      loading: false,
      opacityEdit: null,
    }),
    snapshot: () => ({ ...state }),
    encode: async (value) => value.activeId,
    write,
    onStatus: vi.fn(),
    onError,
    onCheckpoint: vi.fn(),
    onCommit: vi.fn(),
  });
  return {
    controller,
    write,
    onError,
    state,
    fail: () => rejectFirst(new DOMException('Storage quota exhausted', 'QuotaExceededError')),
  };
}

describe('Paint recovery after failed writes', () => {
  it('automatically checkpoints the newer edit that arrived during a failed write', async () => {
    vi.useFakeTimers();
    try {
      const { controller, write, onError, state, fail } = failureFixture();
      const first = controller.flush();
      await vi.advanceTimersByTimeAsync(0);
      expect(write).toHaveBeenCalledWith(expect.objectContaining({ project: 1 }));
      state.revision = Symbol();
      state.activeId = 2;
      controller.schedule();
      fail();
      await expect(first).resolves.toBe(false);
      expect(controller.current()).toBe(false);
      expect(onError).toHaveBeenCalledOnce();
      await vi.advanceTimersByTimeAsync(350);
      expect(write).toHaveBeenCalledTimes(2);
      expect(write).toHaveBeenLastCalledWith(expect.objectContaining({ project: 2, baseline: 1 }));
      expect(controller.current()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not continually retry an unchanged failed checkpoint', async () => {
    vi.useFakeTimers();
    try {
      const { controller, write, onError, fail } = failureFixture();
      const first = controller.flush();
      await vi.advanceTimersByTimeAsync(0);
      fail();
      await expect(first).resolves.toBe(false);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(write).toHaveBeenCalledOnce();
      expect(onError).toHaveBeenCalledOnce();
      expect(controller.current()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
