import { structure, type PartSpec } from './machine-materials.ts';
import type { StatefulSignal } from './machine-stateful-kinds.ts';

function stateful(name: string, signal: StatefulSignal, color: string, detail: string): PartSpec {
  return { ...structure(name, 76, 40, color), signal, category: 'Power', detail };
}

export const STATEFUL_PARTS = {
  setResetLatch: {
    ...structure('Set/reset latch', 76, 40, '#c6ade6'),
    category: 'Power',
    signal: 'setReset',
    detail: 'Connect SET and RESET separately. Starts low, holds when both are low. RESET wins if both are high.',
  } as PartSpec,
  tickRegister: {
    ...structure('Tick register', 76, 40, '#b7c9ee'),
    category: 'Power',
    signal: 'register',
    detail: 'Outputs the previous tick’s sampled input. Starts low. Feedback is allowed only through a register.',
  } as PartSpec,
  clock: stateful('Clock · 1 Hz', 'clock', '#a5d9df', 'Generates a square wave: 0.5 s high and 0.5 s low.'),
  edgeDetector: stateful('Rising edge detector', 'edge', '#e3c48a', 'One simulation tick high on each rising edge.'),
  pulseGenerator: stateful(
    'Pulse · 0.1 s',
    'pulse',
    '#a8c8ef',
    'Generates a six-tick pulse on each rising edge. Retrigger extends the pulse.',
  ),
  toggleLatch: stateful(
    'Toggle latch',
    'toggle',
    '#c6ade6',
    'Starts low and toggles once per rising edge. Reset clears the latch.',
  ),
  counterThree: stateful(
    'Counter · 3',
    'counter',
    '#e8b5a5',
    'Counts rising edges and stays high after the third until reset.',
  ),
  debounce: stateful(
    'Debounce · 0.1 s',
    'debounce',
    '#b4d5a7',
    'Requires six consecutive samples of the new input before changing output.',
  ),
} as const;
