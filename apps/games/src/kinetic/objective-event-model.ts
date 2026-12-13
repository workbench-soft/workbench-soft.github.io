import type { EventPattern } from '../shared/machine-goal-evidence.ts';
import type { Level } from '../shared/machine-level-types.ts';
import { objectivePartName } from './objective-part-name.ts';
import { objectiveCopy } from './objective-copy.ts';
import { fill } from './i18n/define.ts';
import { countText } from './i18n/count-text.ts';

type Text = ReturnType<typeof objectiveCopy>;
const seconds = (ticks: number) => Number((ticks / 60).toFixed(3));
const ticks = (t: Text, value: number) => countText(t.lang, t.ticks, value, { s: seconds(value) });
function interval(t: Text, min: number | undefined, max: number | undefined) {
  if (min !== undefined && max !== undefined)
    return min === max ? ticks(t, min) : fill(t.tickRange, { min, max, minS: seconds(min), maxS: seconds(max) });
  return min !== undefined ? fill(t.atLeast, { ticks: ticks(t, min) }) : fill(t.atMost, { ticks: ticks(t, max!) });
}
const names = {
  'signal-high': 'signalHigh',
  'signal-low': 'signalLow',
  contact: 'contact',
  field: 'field',
  gate: 'gate',
  hazard: 'hazard',
  'pneumatic-pressure': 'pneumaticPressure',
  'transmission-load': 'transmissionLoad',
  'transmission-power': 'transmissionPower',
} as const;
const ports = { 'signal-in': 'signalIn', set: 'setIn', reset: 'resetIn', axle: 'axle', 'air-in': 'airIn' } as const;
type PortKey = (typeof ports)[keyof typeof ports] | 'airOut';

export function objectiveEvent(level: Level, event: EventPattern): string {
  const t = objectiveCopy();
  const at = (name: string, port?: PortKey) => (port ? fill(t.withPort, { name, port: t[port] }) : name);
  const target = at(objectivePartName(level, event.targetId), event.targetPort && ports[event.targetPort]);
  const source = at(objectivePartName(level, event.sourceId), event.sourcePort === 'air-out' ? 'airOut' : undefined);
  const details = [fill(t.fromTo, { event: t[names[event.type]], source, target })];
  if (event.minTick !== undefined || event.maxTick !== undefined)
    details.push(fill(t.startRun, { interval: interval(t, event.minTick, event.maxTick) }));
  if (event.minDelay !== undefined || event.maxDelay !== undefined)
    details.push(fill(t.startPrevious, { interval: interval(t, event.minDelay ?? 1, event.maxDelay) }));
  if (event.minDuration !== undefined || event.maxDuration !== undefined)
    details.push(
      fill(event.maxDuration !== undefined ? t.lastsEnd : t.lasts, {
        interval: interval(t, event.minDuration ?? 1, event.maxDuration),
      }),
    );
  return fill(t.sentence, { all: details.join(t.separator) });
}
