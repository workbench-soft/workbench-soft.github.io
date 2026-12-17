import { describe, expect, it, vi } from 'vitest';
import { World } from 'planck';
import type { Body } from './machine.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { createDoors, DOOR_TICKS, doorOpening } from './machine-terrain-doors.ts';
import { doorShift } from './machine-terrain-door-shift.ts';
import { PPM } from './machine-physics-bodies.ts';

const signal = vi.hoisted(() => ({ on: false }));
vi.mock('./machine-signal-graph.ts', async (load) => ({
  ...(await load<typeof import('./machine-signal-graph.ts')>()),
  hasSignal: () => signal.on,
}));

const door: TerrainPiece = {
  id: 'gate-door',
  shape: 'box',
  material: 'metal',
  x: 200,
  y: 300,
  size: { w: 20, h: 100 },
  door: { signalFrom: 'challenge-sensor' },
};

function tick(world: World, observe: () => void, count: number) {
  for (let i = 0; i < count; i++) {
    world.step(1 / 60);
    observe();
  }
}

describe('W17 CH03 A11 doors', () => {
  it('slides along its own up axis by its height', () => {
    expect(doorShift(door, 1)).toEqual({ dx: 0, dy: -100 });
    const turned = doorShift({ ...door, a: Math.PI / 2 }, 1);
    expect(turned.dx).toBeCloseTo(100);
    expect(turned.dy).toBeCloseTo(0);
  });

  it('opens while the source signals and closes after it stops', () => {
    const world = new World({ x: 0, y: 0 });
    const items: Body[] = [];
    const observe = createDoors(world, items, [door], () => ({}))!;
    const body = world.getBodyList()!;
    tick(world, observe, 5);
    expect(doorOpening(items, door.id)).toBe(0);
    expect(body.getPosition().y * PPM).toBeCloseTo(300);
    signal.on = true;
    tick(world, observe, DOOR_TICKS + 2);
    expect(doorOpening(items, door.id)).toBe(1);
    expect(body.getPosition().y * PPM).toBeCloseTo(200, 0);
    signal.on = false;
    tick(world, observe, DOOR_TICKS + 2);
    expect(doorOpening(items, door.id)).toBe(0);
    expect(body.getPosition().y * PPM).toBeCloseTo(300, 0);
  });
});
