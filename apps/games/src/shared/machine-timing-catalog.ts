import { structure, type PartSpec } from './machine-materials.ts';

function timingPart(name: string, ticks: number, color: string): PartSpec {
  return {
    ...structure(name, 44, 44, color),
    signal: 'timer',
    timerTicks: ticks,
    category: 'Power',
    detail: ticks
      ? 'Requires a continuous high input for ' + ticks / 60 + ' seconds. Resets immediately on low.'
      : 'Passes a connected input through immediately. Turns off when the input goes low.',
  };
}

export const TIMING_PARTS = {
  adjustableTimer: {
    ...timingPart('Adjustable timer', 60, '#a29adf'),
    detail: 'Set a delay of 1–600 simulation ticks in the inspector before running.',
  },
  manualSwitch: {
    ...structure('Manual switch', 60, 40, '#d9c68e'),
    signal: 'manual',
    category: 'Power',
    detail: 'Set the initial state in edit mode or change the live switch during a run in the inspector.',
  } as PartSpec,
  relay: timingPart('Relay · 0 s', 0, '#b2d3bd'),
  timerFast: timingPart('Timer · 0.1 s', 6, '#c2b8ed'),
  timerSecond: timingPart('Timer · 1 s', 60, '#a29adf'),
  timerLong: timingPart('Timer · 2 s', 120, '#8d81cf'),
} as const;
