import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mountUpdates } from './android-update.ts';

const mocks = vi.hoisted(() => ({
  state: vi.fn<() => Promise<unknown>>(),
  cancel: vi.fn<(input: { id: string }) => Promise<void>>(),
  meter: vi.fn<(state: unknown, cancel: () => void, restart: () => void) => void>(),
  clear: vi.fn<() => void>(),
}));
vi.mock('./android-update-bridge.ts', () => ({ bridge: mocks }));
vi.mock('./android-update-view.ts', () => ({ updateView: () => ({ ...mocks, settings: () => vi.fn<() => void>() }) }));
vi.mock('./android-actions-copy.ts', () => ({ actions: () => ({}) }));
vi.mock('@capacitor/app', () => ({ App: { getInfo: () => ({ version: '1' }), addListener: vi.fn<() => void>() } }));

const transfer = { id: '42', version: '2', status: 2, bytes: 10 };
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', { setTimeout, addEventListener: vi.fn<() => void>() });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetAllMocks();
});

it('keeps the last progress and restores polling after a failed Android status read', async () => {
  const next = { ...transfer, bytes: 20 };
  mocks.state.mockResolvedValueOnce(transfer).mockRejectedValueOnce(Error()).mockResolvedValueOnce(next);
  await mountUpdates();
  await vi.advanceTimersToNextTimerAsync();
  expect(mocks.clear).not.toHaveBeenCalled();
  await vi.advanceTimersToNextTimerAsync();
  expect(mocks.meter).toHaveBeenLastCalledWith(next, expect.any(Function), expect.any(Function));
  expect(mocks.cancel).not.toHaveBeenCalled();
});

it('lets the user cancel during recovery and discards the pending retry', async () => {
  mocks.state.mockResolvedValueOnce(transfer).mockRejectedValueOnce(Error());
  await mountUpdates();
  await vi.advanceTimersToNextTimerAsync();
  expect(mocks.clear).not.toHaveBeenCalled();
  const cancel = mocks.meter.mock.calls[0][1];
  cancel();
  await vi.advanceTimersByTimeAsync(30000);
  expect(mocks.cancel).toHaveBeenCalledWith({ id: transfer.id });
  expect(mocks.state).toHaveBeenCalledTimes(2);
});
