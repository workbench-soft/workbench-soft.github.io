import type { Body } from './machine.ts';
import type { StatefulSignal } from './machine-stateful-kinds.ts';

export type SignalMemory = {
  previous: boolean;
  streak: number;
  until: number;
  count: number;
  on: boolean;
};

const initial = (): SignalMemory => ({ previous: false, streak: 0, until: 0, count: 0, on: false });

// One evaluator per physical world; state is reconstructed by deterministic fixed-step replay.
export function statefulEvaluator(states = new Map<string, SignalMemory>()) {
  return (
    kind: StatefulSignal,
    id: string,
    inputs: Body[],
    active: Set<string>,
    tick: number,
    countTarget = 3,
  ): Body[] | undefined => {
    if (kind === 'clock') return inputs.length === 0 && (tick - 1) % 60 < 30 ? [] : undefined;
    if (inputs.length !== 1) {
      states.delete(id);
      return undefined;
    }
    const state = states.get(id) ?? initial();
    states.set(id, state);
    const high = active.has(inputs[0].id);
    const rising = high && !state.previous;
    state.streak = high === state.previous ? Math.min(state.streak + 1, 6) : 1;
    state.previous = high;
    switch (kind) {
      case 'edge':
        state.on = rising;
        break;
      case 'pulse':
        if (rising) state.until = tick + 6;
        state.on = tick < state.until;
        break;
      case 'toggle':
        if (rising) state.on = !state.on;
        break;
      case 'counter':
        if (rising) state.count = Math.min(countTarget, state.count + 1);
        state.on = state.count === countTarget;
        break;
      case 'debounce':
        if (state.streak >= 6) state.on = high;
        break;
    }
    return state.on ? inputs : undefined;
  };
}
