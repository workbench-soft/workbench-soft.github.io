import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasState } from './machine-part-state.ts';
import { traceLight } from './machine-light-trace.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { validPartSettings } from './machine-part-settings.ts';
import { makeConnection } from './machine-wires.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number, extra: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a: 0,
  ...extra,
});
const wire: Link = { id: 'w', from: 'socket', to: 'lamp', length: 0, type: 'wire' };
const rope = (length: number): Link => ({ id: 'r', from: 'lamp', to: 'weight', length, type: 'rope' });
function run(parts: Part[], links: Link[], ticks = 240) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const socket = at('socket', 'wallSocket', 60, 380, { switchOn: true });
const eye = at('eye', 'lightSensor', 220, 340);
const lamp = (extra: Partial<Part>) => at('lamp', 'deskLamp', 420, 300, { flip: true, ...extra });
const weight = at('weight', 'steel', 420, 360);
const lit = () => true;

describe('G08 desk lamp pull cord', () => {
  it('shines on the light sensor while powered and switched on, and not when its cord switch is off', () => {
    expect(hasState(run([socket, lamp({}), eye], [wire]), 'eye', 'on')).toBe(true);
    expect(hasState(run([socket, lamp({ switchOn: false }), eye], [wire]), 'eye', 'on')).toBe(false);
    expect(hasState(run([{ ...socket, switchOn: false }, lamp({}), eye], [wire]), 'eye', 'on')).toBe(false);
  });

  it('turns on once a falling weight jerks the cord taut, and stays on while the weight hangs', () => {
    const items = run([socket, lamp({ switchOn: false }), eye, weight], [wire, rope(100)]);
    const live = items.find((part) => part.id === 'lamp')!;
    expect([live.switchOn, hasState(items, 'lamp', 'on'), hasState(items, 'eye', 'on')]).toEqual([true, true, true]);
    const taut = run([socket, lamp({ switchOn: false }), eye, weight], [wire, rope(61)]);
    expect(taut.find((part) => part.id === 'lamp')!.switchOn).toBe(false);
  });

  it('turns a lit lamp off with the same jerk', () => {
    const items = run([socket, lamp({}), eye, weight], [wire, rope(100)]);
    expect([items.find((part) => part.id === 'lamp')!.switchOn, hasState(items, 'lamp', 'on')]).toEqual([false, false]);
  });

  it('points its cone to the side it faces', () => {
    const left = traceLight([lamp({})], lit).beams;
    const right = traceLight([lamp({ flip: false })], lit).beams;
    expect(left).toHaveLength(3);
    expect(left.every((beam) => beam.x2 < beam.x1 && beam.y2 > beam.y1)).toBe(true);
    expect(right.every((beam) => beam.x2 > beam.x1)).toBe(true);
  });

  it('offers the switch and the mirror settings and takes a rope on its cord', () => {
    expect(instanceParameters('deskLamp').map((p) => [p.key, p.defaultValue])).toEqual([
      ['switchOn', true],
      ['flip', false],
    ]);
    expect(validPartSettings(lamp({ switchOn: false }))).toBe(true);
    expect(makeConnection(lamp({}), weight, [], -1, 'r')).toMatchObject({ type: 'rope', from: 'lamp', length: 100 });
  });
});
