import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { lazyPanels } from './project-panels-loader.ts';
import type { EditorState } from './state.ts';

type Update = (s: EditorState) => void;
const state = (room: string) => ({ room }) as EditorState;
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('loads once and shows the newest state, then updates at once', async () => {
  const update = vi.fn<Update>();
  const fetch = vi.fn<() => Promise<Update>>(async () => update);
  const panels = lazyPanels(fetch);
  panels.update(state('old'));
  panels.update(state('new'));
  await panels.ready();
  expect(update.mock.calls).toEqual([[state('new')]]);
  panels.update(state('next'));
  expect(update).toHaveBeenLastCalledWith(state('next'));
  expect(fetch).toHaveBeenCalledOnce();
});

it('waits before an update retries, but tries at once for a person', async () => {
  const update = vi.fn<Update>();
  const fetch = vi.fn<() => Promise<Update>>().mockRejectedValue(Error('offline'));
  const panels = lazyPanels(fetch);
  panels.update(state('a'));
  await vi.advanceTimersByTimeAsync(0);
  panels.update(state('a'));
  expect(fetch).toHaveBeenCalledTimes(1);
  await expect(panels.ready()).rejects.toThrow('offline');
  expect(fetch).toHaveBeenCalledTimes(2);
  fetch.mockResolvedValue(update);
  await vi.advanceTimersByTimeAsync(3000);
  panels.update(state('b'));
  await panels.ready();
  expect(update).toHaveBeenCalledWith(state('b'));
});
