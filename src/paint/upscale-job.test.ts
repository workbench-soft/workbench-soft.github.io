import { describe, expect, it, vi } from 'vitest';
import { jobsFixture } from './upscale-workflow-fixture';

describe('Paint upscale job ownership', () => {
  it('allows one job and stops its worker and signal once', () => {
    const { jobs, events } = jobsFixture();
    const task = jobs.begin('Preparing')!;
    const worker = { terminate: vi.fn() };
    expect(task.own(worker)).toBe(true);
    expect(jobs.begin('Duplicate')).toBeNull();
    expect(events.clear).toHaveBeenCalledTimes(1);
    jobs.stop();
    jobs.stop();
    expect(task.signal.aborted).toBe(true);
    expect(task.current()).toBe(false);
    expect(worker.terminate).toHaveBeenCalledTimes(1);
    expect(events.running.mock.calls).toEqual([[true], [false]]);
    expect(events.stopped).toHaveBeenCalledTimes(1);
  });

  it('ignores stale feedback, failures and completions without stopping the replacement', () => {
    const { jobs, events } = jobsFixture();
    const old = jobs.begin('Old')!;
    jobs.stop();
    const next = jobs.begin('New')!;
    const worker = { terminate: vi.fn() };
    events.feedback.mockClear();
    events.clear.mockClear();
    old.feedback({ status: 'Old progress', progress: 99 });
    old.fail('Old error');
    old.complete({} as HTMLCanvasElement, {} as HTMLCanvasElement, 'Old result');
    expect(old.own(worker)).toBe(false);
    expect(worker.terminate).toHaveBeenCalledTimes(1);
    expect(events.feedback).not.toHaveBeenCalled();
    expect(events.clear).not.toHaveBeenCalled();
    expect(events.complete).not.toHaveBeenCalled();
    expect(next.current()).toBe(true);
    expect(jobs.busy()).toBe(true);
  });

  it('cleans up failed result presentation after the worker stops', () => {
    const { jobs, events } = jobsFixture();
    const task = jobs.begin('Preparing')!;
    const worker = { terminate: vi.fn() };
    task.own(worker);
    events.complete.mockImplementation(() => {
      expect(worker.terminate).toHaveBeenCalledTimes(1);
      throw new Error('Preview failed');
    });
    task.complete({} as HTMLCanvasElement, {} as HTMLCanvasElement, 'Ready');
    expect(events.feedback).toHaveBeenLastCalledWith({ status: 'Preview failed' });
    expect(events.clear).toHaveBeenCalledTimes(2);
    expect(jobs.busy()).toBe(false);
  });
});
