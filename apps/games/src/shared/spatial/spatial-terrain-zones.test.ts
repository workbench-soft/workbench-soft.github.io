import { beforeAll, describe, expect, it } from 'vitest';
import type { Level } from '../machine-level-types.ts';
import { beginEventTick } from '../machine-physics-events.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { physicsTraces } from '../machine-physics-trace-state.ts';
import { bindLevelTerrain } from '../machine-terrain-physics.ts';
import type { TerrainPiece, Zone } from '../machine-terrain-types.ts';
import { bodies, type Body, type Part } from '../machine.ts';
import { loadRapier } from './rapier-load.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function run(parts: Part[], level: Partial<Level>, ticks: number): Body[] {
  const live = bodies({ space: 'spatial', parts, links: [] });
  bindLevelTerrain(live, { goals: [], space: 'spatial', ...level } as Level);
  for (let i = 0; i < ticks; i++) {
    beginEventTick(live);
    stepSpatial(live);
  }
  return live;
}
function doorY(live: Body[]) {
  const { world, doors } = spatialSimulation(live);
  return world.getRigidBody(doors[0].handle).translation().y * PPM;
}
const events = (live: Body[], type: string) =>
  (physicsTraces.get(live)?.events ?? []).filter((e) => e.type === type).map((e) => e.targetId);
const ball = (x: number, y: number, z: number, id = 'b'): Part => ({ id, kind: 'ball', x, y, z, a: 0 });
const box = (id: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
  ({ id, shape: 'box', material: 'stone', x, y, z, size: { w, h, d } }) as TerrainPiece;
const zone = (id: string, kind: Zone['kind'], x: number, y: number, z: number, w: number, h: number, d: number) =>
  ({ id, kind, x, y, z, size: { w, h, d } }) as Zone;

describe('W17 CH05 zones, doors and tunnels in the spatial world', () => {
  it('rolls a ball through a tunnel that turns into depth', () => {
    const tunnels = [
      {
        id: 'pipe',
        path: [
          { x: 100, y: 200, z: 0 },
          { x: 400, y: 260, z: 0 },
          { x: 400, y: 340, z: -300 },
        ],
        inner: { w: 64, h: 64 },
        wall: 12,
      },
    ];
    const [b] = run([ball(120, 196, 0)], { tunnels }, 420);
    expect(b.z).toBeLessThan(-280);
  });

  it('records a gate passed in the floor plane and a hazard touched below it', () => {
    const zones = [
      zone('ring', 'gate', 400, 300, 50, 80, 10, 80),
      zone('other', 'gate', 400, 300, -150, 80, 10, 80),
      zone('spikes', 'hazard', 400, 500, 50, 200, 20, 200),
    ];
    const live = run([ball(400, 100, 50)], { zones }, 90);
    expect(new Set(events(live, 'gate'))).toEqual(new Set(['ring']));
    expect(events(live, 'hazard')).toContain('spikes');
  });

  it('slides a door open while a resting ball presses its limit switch', () => {
    const terrain = [
      // The floor tilts 3° toward the switch, so the weight ball leans on it.
      { ...box('floor', 400, 630, 0, 800, 20, 400), a: 0.05 },
      { ...box('door', 500, 570, 0, 20, 100, 120), material: 'metal', door: { signalFrom: 'sw' } } as TerrainPiece,
    ];
    const sw: Part = { id: 'sw', kind: 'limitSwitch', x: 200, y: 592, z: 0, a: 0 };
    const idle = run([sw], { terrain }, 60);
    expect(doorY(idle)).toBeCloseTo(570, 0);
    const pressed = run([sw, ball(163, 580, 0, 'w')], { terrain }, 120);
    expect(doorY(pressed)).toBeCloseTo(470, 0);
  });
});
