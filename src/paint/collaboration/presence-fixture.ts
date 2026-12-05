import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createPresenceInput } from '../engine/shared-presence-input';
import { connectSharedPresence } from './presence-controller';
import type { PresenceAwareness, PresenceScheduler } from './presence-types';

export const size = { width: 960, height: 600 };
export const identity = { name: 'Artist', color: '#123456' };
export const presence = (overrides: object = {}) => ({
  version: 1,
  user: identity,
  tool: 'brush',
  cursor: { x: 10, y: 20 },
  selection: null,
  stroke: null,
  ...overrides,
});

export function testClock() {
  let now = 0,
    next = 1;
  const tasks = new Map<number, { at: number; run: () => void }>();
  const scheduler: PresenceScheduler = {
    now: () => now,
    schedule: (run, delay) => {
      const id = next++;
      tasks.set(id, { at: now + delay, run });
      return id;
    },
    cancel: (id) => {
      tasks.delete(id as number);
    },
  };
  return {
    scheduler,
    tasks,
    advance(ms: number) {
      now += ms;
      for (const [id, task] of tasks)
        if (task.at <= now) {
          tasks.delete(id);
          task.run();
        }
    },
  };
}

export class TestAwareness implements PresenceAwareness {
  clientID = 1;
  states = new Map<number, unknown>();
  listeners = new Set<() => void>();
  writes: unknown[] = [];
  getStates = () => this.states;
  setLocalStateField(field: string, value: unknown) {
    this.writes.push(value);
    this.states.set(this.clientID, { ...(this.states.get(this.clientID) as object), [field]: value });
    this.emit();
  }
  on(_event: 'change', listener: () => void) {
    this.listeners.add(listener);
  }
  off(_event: 'change', listener: () => void) {
    this.listeners.delete(listener);
  }
  emit() {
    for (const listener of this.listeners) listener();
  }
}

export function presenceFixture(mounted = true) {
  const target = new EventTarget();
  const awareness = new TestAwareness();
  const clock = testClock();
  const input = createPresenceInput(() => size);
  const show = vi.fn();
  const mount = () => registerPaintPort(target, 'collaboration-presence', { ...input, show });
  if (mounted) mount();
  const visibility = Object.assign(new EventTarget(), { visibilityState: 'visible' as DocumentVisibilityState });
  const connection = connectSharedPresence({
    target,
    awareness,
    identity,
    size: () => size,
    scheduler: clock.scheduler,
    visibility,
  });
  return { target, awareness, input, show, clock, connection, visibility, mount };
}
