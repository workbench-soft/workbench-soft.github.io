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
  relay: timingPart('Relay · 0 s', 0, '#b2d3bd'),
  timerFast: timingPart('Timer · 0.1 s', 6, '#c2b8ed'),
  timerSecond: timingPart('Timer · 1 s', 60, '#a29adf'),
  timerLong: timingPart('Timer · 2 s', 120, '#8d81cf'),
} as const;
