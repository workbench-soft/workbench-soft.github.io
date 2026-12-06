import { afterEach, describe, expect, it, vi } from 'vitest';
import { controlView, pendingRun, runCommandId, stepReceipt } from './run-outbox-test-support.ts';

import { fixture, snapshot } from './run-outbox-controller-fixture.ts';

afterEach(() => vi.useRealTimers());

describe('durable run command coordinator', () => {
  it('stages before sending and keeps the receipt until its committed Step pose arrives', async () => {
    const { controller, storage, link, status } = fixture();
    let finish!: (value: boolean) => void;
    storage.stage.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await controller.load();
    controller.snapshot(snapshot(), link);
    expect(controller.submit({ t: 'step', expectedTick: 12 }, runCommandId)).toBe(true);
    expect(link.send).not.toHaveBeenCalled();
    expect(controller.submit({ t: 'speed', speed: 2 })).toBe(false);
    finish(true);
    await vi.waitFor(() => expect(link.send).toHaveBeenCalledOnce());
    controller.accept(stepReceipt());
    controller.snapshot({ ...snapshot(), view: controlView({ controlRev: 4, tick: 13 }) }, link);
    expect(storage.settle).not.toHaveBeenCalled();
    controller.snapshot(
      {
        ...snapshot(),
        view: controlView({ controlRev: 4, tick: 13 }),
        pose: { controlRev: 4, tick: 13, runId: controlView().runId },
      },
      link,
    );
    await vi.waitFor(() => expect(controller.blocked).toBe(false));
    expect(storage.settle).toHaveBeenCalledOnce();
    expect(status).toHaveBeenLastCalledWith('idle', undefined);
    controller.disconnect();
  });
  it('replays the same pending command after capability loss without rebasing or raw fallback', async () => {
    const { controller, storage, link } = fixture(),
      original = pendingRun();
    storage.read.mockResolvedValue(original);
    await controller.load();
    controller.snapshot({ ...snapshot(), capabilities: [] }, link);
    expect(link.send).not.toHaveBeenCalled();
    expect(controller.blocked).toBe(true);
    controller.snapshot({ ...snapshot(), rev: 20, view: controlView({ controlRev: 25 }) }, link);
    expect(link.send).toHaveBeenCalledExactlyOnceWith(original.command);
    controller.disconnect();
    controller.snapshot(snapshot(), link);
    expect(link.send).toHaveBeenNthCalledWith(2, original.command);
    controller.disconnect();
  });
  it('recovers the other tab’s stored action and never sends the losing attempted command', async () => {
    const { controller, storage, link } = fixture(),
      other = pendingRun();
    await controller.load();
    controller.snapshot(snapshot(), link);
    storage.stage.mockResolvedValue(false);
    storage.read.mockResolvedValue(other);
    controller.submit({ t: 'speed', speed: 2 });
    await vi.waitFor(() => expect(link.send).toHaveBeenCalledExactlyOnceWith(other.command));
    controller.disconnect();
  });
  it('keeps an exact receipt after settlement failure for reload recovery', async () => {
    const { controller, storage, link } = fixture(),
      original = pendingRun();
    storage.read.mockResolvedValue(original);
    storage.settle.mockRejectedValue(Error('Quota'));
    await controller.load();
    controller.snapshot(snapshot(), link);
    controller.accept(stepReceipt());
    controller.snapshot({ ...snapshot(), view: controlView({ controlRev: 5 }) }, link);
    await vi.waitFor(() => expect(storage.settle).toHaveBeenCalledOnce());
    expect(controller.blocked).toBe(true);
    expect(controller.flight.pending).toEqual(original);
    controller.disconnect();
  });
  it('clears its timeout on a synchronous send failure and can replay on the next socket', async () => {
    vi.useFakeTimers();
    const { controller, storage, link } = fixture();
    storage.read.mockResolvedValue(pendingRun());
    await controller.load();
    link.send.mockImplementationOnce(() => {
      throw Error('Closed');
    });
    link.reconnect.mockImplementation(() => controller.disconnect());
    controller.snapshot(snapshot(), link);
    expect(vi.getTimerCount()).toBe(0);
    controller.snapshot(snapshot(), link);
    expect(link.send).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1);
    controller.disconnect();
  });
});
