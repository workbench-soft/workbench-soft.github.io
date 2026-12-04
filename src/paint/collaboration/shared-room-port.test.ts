import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { getSharedRoomControls, registerSharedRoomControls } from './shared-room-port';
import { sharedRoomFixture } from './shared-room-fixture';

describe('configured shared-room control capability', () => {
  it('stays unavailable until explicitly registered and notifies both typed registry and React consumers', () => {
    const target = new EventTarget();
    const slot = getSharedRoomControls(target);
    const receive = vi.fn();
    const notify = vi.fn();
    const stopWaiting = awaitPaintPort(target, 'shared-room-controls', receive);
    const stop = slot.subscribe(notify);
    expect(slot.getSnapshot()).toBeNull();
    expect(receive).not.toHaveBeenCalled();
    const port = sharedRoomFixture();
    const unregister = registerSharedRoomControls(target, port);
    expect(slot.getSnapshot()).toBe(port);
    expect(receive).toHaveBeenCalledExactlyOnceWith(port);
    expect(notify).toHaveBeenCalledOnce();
    expect(() => registerSharedRoomControls(target, sharedRoomFixture())).toThrow('already registered');
    unregister();
    expect(slot.getSnapshot()).toBeNull();
    expect(notify).toHaveBeenCalledTimes(2);
    stop();
    stopWaiting();
    registerSharedRoomControls(target, port)();
    expect(notify).toHaveBeenCalledTimes(2);
  });

  it('makes old disposal inert when the same coordinator object is registered again', () => {
    const target = new EventTarget();
    const port = sharedRoomFixture();
    const first = registerSharedRoomControls(target, port);
    first();
    const second = registerSharedRoomControls(target, port);
    first();
    expect(getSharedRoomControls(target).getSnapshot()).toBe(port);
    second();
    const receive = vi.fn();
    const cancel = awaitPaintPort(target, 'shared-room-controls', receive);
    expect(receive).not.toHaveBeenCalled();
    cancel();
  });
});
