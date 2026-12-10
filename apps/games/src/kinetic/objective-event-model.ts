import type { EventPattern } from '../shared/machine-goal-evidence.ts';
import type { Level } from '../shared/machine-level-types.ts';
import { objectivePartName } from './objective-part-name.ts';

const seconds = (ticks: number) => Number((ticks / 60).toFixed(3)) + ' s';
const ticks = (value: number) => value + (value === 1 ? ' tick' : ' ticks') + ' (' + seconds(value) + ')';
const interval = (min: number | undefined, max: number | undefined) =>
  min !== undefined && max !== undefined
    ? min === max
      ? ticks(min)
      : min + '–' + max + ' ticks (' + seconds(min) + '–' + seconds(max) + ')'
    : min !== undefined
      ? 'at least ' + ticks(min)
      : 'at most ' + ticks(max!);
const names = {
  'signal-high': 'HIGH signal',
  'signal-low': 'LOW signal',
  contact: 'Physical contact',
  field: 'Field influence',
  gate: 'Gate',
  hazard: 'Hazard',
  'pneumatic-pressure': 'Air pressure',
  'transmission-load': 'Transmitted load',
  'transmission-power': 'Transmitted power',
} as const;
const ports = {
  'signal-in': 'signal input',
  set: 'SET input',
  reset: 'RESET input',
  axle: 'axle',
  'air-in': 'AIR IN port',
} as const;

export function objectiveEvent(level: Level, event: EventPattern): string {
  const target = objectivePartName(level, event.targetId) + (event.targetPort ? ' ' + ports[event.targetPort] : '');
  const source = objectivePartName(level, event.sourceId) + (event.sourcePort === 'air-out' ? ' AIR OUT port' : '');
  const details = [names[event.type] + ' from ' + source + ' to ' + target];
  if (event.minTick !== undefined || event.maxTick !== undefined)
    details.push('start ' + interval(event.minTick, event.maxTick) + ' after the run begins');
  if (event.minDelay !== undefined || event.maxDelay !== undefined)
    details.push('start ' + interval(event.minDelay ?? 1, event.maxDelay) + ' after the previous event starts');
  if (event.minDuration !== undefined || event.maxDuration !== undefined)
    details.push(
      'lasts ' +
        interval(event.minDuration ?? 1, event.maxDuration) +
        (event.maxDuration !== undefined ? ' and must end' : ''),
    );
  return details.join('; ') + '.';
}
