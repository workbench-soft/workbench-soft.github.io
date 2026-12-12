import { describe, expect, it, vi } from 'vitest';
import { Mesh, Scene } from 'three';
import type { Level } from '../../shared/machine-level-types.ts';
import { cutawayEye, CUT_OPACITY } from './depth-cues.ts';
import { IDENTITY } from './types.ts';

const level: Level = {
  title: 'Door cutaway',
  description: 'Wall and live door.',
  budget: 0,
  parts: [],
  goals: [],
  space: 'spatial',
  terrain: [
    {
      id: 'door',
      shape: 'box',
      material: 'metal',
      x: 0,
      y: 0,
      z: 100,
      size: { w: 80, h: 100, d: 20 },
      door: { signalFrom: 's' },
    },
    { id: 'aside', shape: 'box', material: 'stone', x: 200, y: 0, z: 100, size: { w: 80, h: 100, d: 20 } },
  ],
};
vi.mock('../../shared/machine-levels.ts', () => ({ getLevel: (index: number) => (index === 1 ? level : undefined) }));
const { spatialTerrainView } = await import('./terrain-cut.ts');
const { syncTerrainMeshes, disposeTerrainMeshes } = await import('../gpu-terrain.ts');
const { look } = await import('../gpu-terrain-mesh.ts');

const eye = [0, 0, 500] as const;
const focus = { id: 'focus', center: [0, 0, 0] as const, half: [10, 10, 10] as const, q: IDENTITY };

function meshes(scene: Scene) {
  const found: Mesh[] = [];
  scene.traverse((node) => {
    if (node instanceof Mesh) found.push(node);
  });
  return found;
}

describe('Spatial terrain frames', () => {
  it('builds the terrain and applies the cutaway to the occluding door on its first frame', () => {
    const scene = new Scene();
    const state = { level: 1, signals: new Set<string>() };
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    const [door, aside] = meshes(scene);
    expect(door.material).toBe(look(scene, 'metal').clear);
    expect(look(scene, 'metal').clear.opacity).toBe(CUT_OPACITY);
    expect(aside.material).toBe(look(scene, 'stone').solid);
    expect(door.position.toArray()).toEqual([0, -0, 100]);
    const offCentre = { ...focus, center: [200, 0, 0] as const };
    const cameraEye = [0, 0, 300] as const;
    syncTerrainMeshes(scene, spatialTerrainView(state, cameraEye, offCentre));
    expect(aside.material).toBe(look(scene, 'stone').solid);
    const origin = cutawayEye(cameraEye, offCentre.center, 'front');
    syncTerrainMeshes(scene, spatialTerrainView(state, origin, offCentre));
    expect(door.material).toBe(look(scene, 'metal').solid);
    expect(aside.material).toBe(look(scene, 'stone').clear);
    disposeTerrainMeshes(scene);
  });

  it('uses the current open door position for both occlusion and rendering without rebuilding the mesh', () => {
    const scene = new Scene();
    const state = { level: 1, signals: new Set<string>() };
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    const [door] = meshes(scene);
    state.signals.add('s');
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    expect(meshes(scene)[0]).toBe(door);
    expect(door.position.y).toBe(100);
    expect(door.material).toBe(look(scene, 'metal').solid);
    state.signals.clear();
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    expect(door.material).toBe(look(scene, 'metal').clear);
    disposeTerrainMeshes(scene);
  });

  it('restores the solid material on cleared focus or planar view and removes terrain on mission change', () => {
    const scene = new Scene();
    const state = { level: 1, signals: new Set<string>() };
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    const [door] = meshes(scene);
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, null));
    expect(door.material).toBe(look(scene, 'metal').solid);
    syncTerrainMeshes(scene, spatialTerrainView(state, eye, focus));
    expect(door.material).toBe(look(scene, 'metal').clear);
    syncTerrainMeshes(scene, state);
    expect(door.material).toBe(look(scene, 'metal').solid);
    syncTerrainMeshes(scene, spatialTerrainView({ ...state, level: 2 }, eye, focus));
    expect(meshes(scene)).toEqual([]);
    disposeTerrainMeshes(scene);
  });
});
