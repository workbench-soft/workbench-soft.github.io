import { describe, expect, it, vi } from 'vitest';
import { publishRecentRows } from '../../../public/paint/modules/recent-rows-port.js';

describe('Paint recent rows UI boundary', () => {
  it('publishes visible entries and busy state independently, with unsubscribe', () => {
    const target = new EventTarget();
    const runAction = vi.fn(async () => {});
    const expand = vi.fn();
    const recovery = { getSnapshot: vi.fn(), subscribe: vi.fn(), setEnabled: vi.fn(), reset: vi.fn() };
    const published = publishRecentRows(target, runAction, expand, recovery);
    const receive = vi.fn();
    target.dispatchEvent(new CustomEvent('paint:request-recent-rows', { detail: receive }));
    const port = receive.mock.calls[0][0];
    expect(port.runAction).toBe(runAction);
    expect(port.expand).toBe(expand);
    expect(port.recovery).toBe(recovery);
    void port.runAction('open', 'a');
    expect(runAction).toHaveBeenCalledExactlyOnceWith('open', 'a');
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    const entries = [{ id: 'a', name: 'Ink', updated: 1 }];
    published.update(entries, true);
    published.setBusy(true);
    published.setBusy(true);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(port.getState()).toEqual({ entries, busy: true, hasMore: true, message: 'Loading recent projects…' });
    expect(port.getState().entries).toBe(entries);
    published.setHasMore(false);
    published.setHasMore(false);
    published.setMessage('Ready');
    published.setMessage('Ready');
    expect(listener).toHaveBeenCalledTimes(4);
    expect(port.getState()).toEqual({ entries, busy: true, hasMore: false, message: 'Ready' });
    stop();
    published.setBusy(false);
    expect(listener).toHaveBeenCalledTimes(4);
  });
});
