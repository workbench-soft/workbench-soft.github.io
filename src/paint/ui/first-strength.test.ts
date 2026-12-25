import { expect, it } from 'vitest';
import { firstStrength } from './first-strength';
import type { ToolSettingsPort } from './tool-settings-types';

function settings(strength = '50') {
  const listeners = new Set<Parameters<ToolSettingsPort['subscribe']>[0]>();
  const state = { strength };
  const port: ToolSettingsPort = {
    getState: () => ({ ...state }),
    apply(id, value) {
      if (state.strength === value) return;
      state.strength = String(value);
      for (const listener of listeners) listener(id, value);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return { port, state };
}

it('starts Dodge and Burn gently and the other retouch tools in the middle', () => {
  const { port, state } = settings();
  const strength = firstStrength(port);
  strength.offer(true);
  expect(state.strength).toBe('15');
  strength.offer(false);
  expect(state.strength).toBe('50');
});

it('keeps the strength a person set, even back at the first value', () => {
  const { port, state } = settings();
  const strength = firstStrength(port);
  port.apply('strength', '60');
  strength.offer(true);
  expect(state.strength).toBe('60');
  port.apply('strength', '50');
  strength.offer(true);
  expect(state.strength).toBe('50');
});

it('keeps a set strength when the panel opens again', () => {
  const { port, state } = settings('35');
  firstStrength(port).offer(true);
  expect(state.strength).toBe('35');
});
