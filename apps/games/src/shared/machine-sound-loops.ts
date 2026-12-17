import { PARTS, type Body } from './machine.ts';
import { fieldProfile } from './machine-field-force.ts';
import { isPowered } from './machine-signal-graph.ts';
import type { MachineSoundLoop } from './machine-sound-types.ts';

export const MAX_SOUND_LOOPS = 4;
const priority: Record<MachineSoundLoop['kind'], number> = { hamster: 5, motor: 4, fan: 3, belt: 2, wheel: 1 };

function deviceLoop(items: Body[], model: Body): MachineSoundLoop | undefined {
  if (!isPowered(items, model)) return;
  const spec = PARTS[model.kind];
  let kind: MachineSoundLoop['kind'];
  let speed: number;
  if (spec.field === 'fan') {
    kind = 'fan';
    speed = (fieldProfile(model.kind)?.strength ?? 0) / 90;
  } else if (spec.belt !== undefined) {
    kind = 'belt';
    speed = Math.abs(spec.belt) / 6;
  } else if (spec.motor !== undefined || spec.drive !== undefined || spec.transmission) {
    kind =
      model.kind === 'hamster' || model.kind === 'switchedHamster'
        ? 'hamster'
        : spec.motor !== undefined || spec.drive !== undefined
          ? 'motor'
          : 'wheel';
    speed = Math.abs(model.spin) / 6;
  } else return;
  if (!Number.isFinite(speed) || speed < 0.02) return;
  return { id: model.id, kind, speed: Math.round(Math.min(1, speed) * 100) / 100 };
}

export function machineSoundLoops(items: Body[]): MachineSoundLoop[] {
  const loops: MachineSoundLoop[] = [];
  for (const model of items) {
    const loop = deviceLoop(items, model);
    if (loop) loops.push(loop);
  }
  return loops
    .toSorted(
      (a, b) => priority[b.kind] - priority[a.kind] || b.speed - a.speed || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    )
    .slice(0, MAX_SOUND_LOOPS);
}
