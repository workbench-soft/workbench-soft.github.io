import { Group, LineSegments, Mesh, MeshStandardMaterial, type Material, type Scene } from 'three';
import type { Level } from '../shared/machine-level-types.ts';
import { getLevel } from '../shared/machine-levels.ts';
import type { TerrainMaterial, TerrainPiece } from '../shared/machine-terrain-types.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import { doorPosition } from '../shared/machine-terrain-door-pose.ts';
import { standingWall } from '../shared/machine-terrain-blocks.ts';
import { brokenWalls } from './run-marks.ts';
import { terrainMarks } from './gpu-terrain-marks.ts';
import { disposeTerrainLooks, look, pieceMesh } from './gpu-terrain-mesh.ts';

type Built = {
  level: Level;
  broken: string;
  group: Group;
  walls: [string, Mesh][];
  doors: { mesh: Mesh; piece: TerrainPiece }[];
};
const built = new WeakMap<Scene, Built>();
export type TerrainView = {
  level?: number;
  signals?: ReadonlySet<string>;
  /** Wall blocks that blasts broke; the board state of a planar view answers for itself. */
  brokenWalls?: ReadonlySet<string>;
  terrainCut?: { ids: ReadonlySet<string>; opacity: number };
};
const NO_CUT = new Set<string>();

function dispose(entry: Built) {
  entry.group.removeFromParent();
  const materials = new Set<Material>();
  entry.group.traverse((node) => {
    if (!(node instanceof Mesh) && !(node instanceof LineSegments)) return;
    node.geometry.dispose();
    if (!(node.material instanceof MeshStandardMaterial)) materials.add(node.material as Material);
  });
  for (const material of materials) material.dispose();
}

// Rebuilds the walls and marks when the level changes or a blast opens a wall, and slides doors by the signals.
// The board view is the editor state, which also carries the level and signals.
export function syncTerrainMeshes(scene: Scene, board: object) {
  const view = board as TerrainView;
  const level = view.level === undefined ? undefined : getLevel(view.level);
  const gone = view.brokenWalls ?? brokenWalls(board);
  const broken = [...gone].join();
  let entry = built.get(scene);
  if (entry && (entry.level !== level || entry.broken !== broken)) {
    dispose(entry);
    built.delete(scene);
    entry = undefined;
  }
  if (!level) return;
  if (!entry) {
    const group = new Group();
    const walls: Built['walls'] = [];
    const doors: Built['doors'] = [];
    for (const piece of resolveTerrain(level).terrain) {
      for (const run of standingWall(piece, (id) => gone.has(id))) {
        const mesh = pieceMesh(scene, run);
        group.add(mesh);
        walls.push([piece.id, mesh]);
        if (piece.door) doors.push({ mesh, piece });
      }
    }
    group.add(terrainMarks(level));
    scene.add(group);
    built.set(scene, (entry = { level, broken, group, walls, doors }));
  }
  for (const { mesh, piece } of entry.doors) {
    const [x, y, z] = doorPosition(piece, view.signals?.has(piece.door!.signalFrom) ? 1 : 0);
    mesh.position.set(x, -y, z);
  }
  cutTerrain(scene, view.terrainCut?.ids ?? NO_CUT, view.terrainCut?.opacity ?? 1);
}

/** S3D05 cut: walls between the camera and the focus turn see-through; the rest stay solid. */
export function cutTerrain(scene: Scene, ids: ReadonlySet<string>, opacity: number) {
  for (const [id, mesh] of built.get(scene)?.walls ?? []) {
    const { solid, clear } = look(scene, mesh.userData.material as TerrainMaterial);
    clear.opacity = opacity;
    mesh.material = ids.has(id) ? clear : solid;
  }
}

/** Final scene teardown releases the scene-local geometry and material cache. */
export function disposeTerrainMeshes(scene: Scene) {
  const entry = built.get(scene);
  if (entry) dispose(entry);
  built.delete(scene);
  disposeTerrainLooks(scene);
}
