import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { SharedRoomControlsPort } from './shared-room-types';

const key = Symbol.for('workbench-soft.paint.shared-room-controls.v1');
type RoomControlsSlot = {
  getSnapshot: () => SharedRoomControlsPort | null;
  subscribe: (listener: () => void) => () => void;
  register: (port: SharedRoomControlsPort) => () => void;
};

function roomControlsSlot(target: EventTarget): RoomControlsSlot {
  const existing = Reflect.get(target, key) as RoomControlsSlot | undefined;
  if (existing) return existing;
  let current: SharedRoomControlsPort | null = null;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };
  const slot: RoomControlsSlot = {
    getSnapshot: () => current,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    register(port) {
      if (current) throw new Error('Shared room controls are already registered.');
      const unregister = registerPaintPort(target, 'shared-room-controls', port);
      current = port;
      notify();
      let active = true;
      return () => {
        if (!active || current !== port) return;
        active = false;
        unregister();
        current = null;
        notify();
      };
    },
  };
  Reflect.set(target, key, slot);
  return slot;
}

// Reading availability never creates a service or advertises an unavailable command port.
export function getSharedRoomControls(target: EventTarget) {
  return roomControlsSlot(target);
}

export function registerSharedRoomControls(target: EventTarget, port: SharedRoomControlsPort): () => void {
  return roomControlsSlot(target).register(port);
}
