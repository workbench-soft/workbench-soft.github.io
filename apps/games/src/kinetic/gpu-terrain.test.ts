import { describe, expect, it, vi } from 'vitest';
import { Mesh, Scene } from 'three';
import type { Level } from '../shared/machine-level-types.ts';

const level: Level = {
  title: 'Door',
  description: 'A door and a wall.',
  budget: 0,
  parts: [],
  goals: [],
  terrain: [
    { id: 'wall', shape: 'box', material: 'stone', x: 100, y: 300, size: { w: 200, h: 20 } },
    { id: 'door', shape: 'box', material: 'metal', x: 300, y: 250, size: { w: 20, h: 100 }, door: { signalFrom: 's' } },
  ],
};
vi.mock('../shared/machine-levels.ts', () => ({ getLevel: (index: number) => (index === 1 ? level : undefined) }));
const { disposeTerrainMeshes, syncTerrainMeshes } = await import('./gpu-terrain.ts');
const { look } = await import('./gpu-terrain-mesh.ts');

const meshes = (scene: Scene) => {
  const found: Mesh[] = [];
  scene.traverse((node) => node instanceof Mesh && found.push(node));
  return found;
};

describe('W17 CH03 3D terrain meshes', () => {
  it('extrudes each wall in y-up space and slides doors by the signal', () => {
    const scene = new Scene();
    syncTerrainMeshes(scene, { level: 1, signals: new Set() });
    const [wall, door] = meshes(scene);
    expect(wall.position.y).toBe(-300);
    expect(door.position.y).toBe(-250);
    syncTerrainMeshes(scene, { level: 1, signals: new Set(['s']) });
    expect(door.position.y).toBe(-150);
  });

  it('removes the walls when the mission has none', () => {
    const scene = new Scene();
    syncTerrainMeshes(scene, { level: 1, signals: new Set() });
    syncTerrainMeshes(scene, { level: 2, signals: new Set() });
    expect(meshes(scene)).toEqual([]);
  });

  it('releases terrain geometry and both shared material variants once on final teardown', () => {
    const scene = new Scene();
    syncTerrainMeshes(scene, { level: 1 });
    const [wall, door] = meshes(scene);
    const stone = look(scene, 'stone');
    const metal = look(scene, 'metal');
    const resources = [wall.geometry, door.geometry, stone.solid, stone.clear, metal.solid, metal.clear];
    const released = resources.map((resource) => {
      const listener = vi.fn<() => void>();
      resource.addEventListener('dispose', listener);
      return listener;
    });
    disposeTerrainMeshes(scene);
    disposeTerrainMeshes(scene);
    expect(meshes(scene)).toEqual([]);
    expect(released.map((listener) => listener.mock.calls.length)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(look(scene, 'stone')).not.toBe(stone);
    disposeTerrainMeshes(scene);
  });
});
