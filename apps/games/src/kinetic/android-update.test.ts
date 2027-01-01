import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mountUpdates } from './android-update.ts';

const mocks = vi.hoisted(() => ({
  state: vi.fn<() => Promise<unknown>>(),
  cancel: vi.fn<(input: { id: string }) => Promise<void>>(),
  meter: vi.fn<(state: unknown, cancel: () => void, restart: () => void) => void>(),
  ask: vi.fn<() => Promise<boolean>>(),
  install: vi.fn<(input: { id: string }) => Promise<void>>(),
  clear: vi.fn<() => void>(),
}));
vi.mock('./android-update-bridge.ts', () => ({ bridge: mocks }));
vi.mock('./android-update-view.ts', () => ({ updateView: () => ({ ...mocks, settings: () => vi.fn<() => void>() }) }));
vi.mock('./android-actions-copy.ts', () => ({ actions: () => ({}) }));
vi.mock('@capacitor/app', () => ({
  App: { getInfo: () => ({ version: '2027.01.01.9', build: '9' }), addListener: vi.fn<() => void>() },
}));

const transfer = { id: '42', version: '2027.01.01.10', status: 2, bytes: 10 };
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

it.each(['2026.12.31.8', '2026.12.31.9', 'invalid'])(
  'discards superseded or invalid APK %s before prompting',
  async (version) => {
    mocks.state.mockResolvedValueOnce({ ...transfer, status: 8, version });
    await mountUpdates();
    expect(mocks.cancel).toHaveBeenCalledWith({ id: transfer.id });
    expect(mocks.ask).not.toHaveBeenCalled();
    expect(mocks.install).not.toHaveBeenCalled();
  },
);

it('stops a superseded transfer without displaying progress', async () => {
  mocks.state.mockResolvedValueOnce({ ...transfer, version: '2026.12.31.8' });
  await mountUpdates();
  expect(mocks.cancel).toHaveBeenCalledWith({ id: transfer.id });
  expect(mocks.meter).not.toHaveBeenCalled();
});

it('still offers a newer downloaded APK and installs only after confirmation', async () => {
  mocks.state.mockResolvedValueOnce({ ...transfer, status: 8 });
  mocks.ask.mockResolvedValueOnce(true);
  await mountUpdates();
  expect(mocks.ask).toHaveBeenCalledBefore(mocks.install);
  expect(mocks.install).toHaveBeenCalledWith({ id: transfer.id });
  expect(mocks.cancel).not.toHaveBeenCalled();
});

it('restores the live download after cancellation fails and lets the next attempt succeed', async () => {
  const next = { ...transfer, bytes: 50 };
  mocks.state.mockResolvedValueOnce(transfer).mockResolvedValueOnce(next);
  mocks.cancel.mockRejectedValueOnce(Error()).mockResolvedValueOnce(undefined);
  await mountUpdates();
  mocks.meter.mock.calls[0][1]();
  await vi.advanceTimersByTimeAsync(1000);
  expect(mocks.meter).toHaveBeenLastCalledWith(next, expect.any(Function), expect.any(Function));
  mocks.meter.mock.calls[1][1]();
  await vi.advanceTimersByTimeAsync(10000);
  expect(mocks.cancel).toHaveBeenCalledTimes(2);
  expect(mocks.cancel).toHaveBeenLastCalledWith({ id: transfer.id });
  expect(mocks.state).toHaveBeenCalledTimes(2);
});
