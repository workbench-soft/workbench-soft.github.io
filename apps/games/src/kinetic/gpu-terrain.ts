import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, type Scene } from 'three';
import type { Level } from '../shared/machine-level-types.ts';
import { getLevel } from '../shared/machine-levels.ts';
import type { TerrainMaterial, TerrainPiece } from '../shared/machine-terrain-types.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import { terrainPolygons } from '../shared/machine-terrain-geometry.ts';
import { doorShift } from '../shared/machine-terrain-doors.ts';

const COLORS: Record<TerrainMaterial, number> = {
  stone: 0x6b7380,
  brick: 0x8c4536,
  wood: 0x8a6238,
  dirt: 0x6a5238,
  metal: 0x6d8b9a,
  rubber: 0x4a3c4d,
};
const DEPTH = 48;
type Built = { level: Level; group: Group; doors: { mesh: Mesh; piece: TerrainPiece }[] };
const built = new WeakMap<Scene, Built>();
export type TerrainView = { level?: number; signals?: ReadonlySet<string> };

// One extruded mesh per wall piece, in three's y-up space.
function pieceMesh(piece: TerrainPiece, materials: Map<TerrainMaterial, MeshStandardMaterial>) {
  const shapes = terrainPolygons(piece).map((poly) => {
    const shape = new Shape();
    poly.forEach(([x, y], i) => (i ? shape.lineTo(x - piece.x, piece.y - y) : shape.moveTo(x - piece.x, piece.y - y)));
    return shape;
  });
  const depth = piece.size.d ?? DEPTH;
  const geometry = new ExtrudeGeometry(shapes, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  let material = materials.get(piece.material);
  if (!material)
    materials.set(piece.material, (material = new MeshStandardMaterial({ color: COLORS[piece.material] })));
  const mesh = new Mesh(geometry, material);
  mesh.position.set(piece.x, -piece.y, piece.z ?? 0);
  mesh.receiveShadow = true;
  return mesh;
}

function dispose(entry: Built) {
  entry.group.removeFromParent();
  const materials = new Set<MeshStandardMaterial>();
  entry.group.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.dispose();
    materials.add(node.material as MeshStandardMaterial);
  });
  for (const material of materials) material.dispose();
}

// Rebuilds the walls when the level changes and slides doors by the signals.
// The board view is the editor state, which also carries the level and signals.
export function syncTerrainMeshes(scene: Scene, board: object) {
  const view = board as TerrainView;
  const level = view.level === undefined ? undefined : getLevel(view.level);
  let entry = built.get(scene);
  if (entry && entry.level !== level) {
    dispose(entry);
    built.delete(scene);
    entry = undefined;
  }
  if (!level) return;
  if (!entry) {
    const group = new Group();
    const materials = new Map<TerrainMaterial, MeshStandardMaterial>();
    const doors: Built['doors'] = [];
    for (const piece of resolveTerrain(level).terrain) {
      const mesh = pieceMesh(piece, materials);
      group.add(mesh);
      if (piece.door) doors.push({ mesh, piece });
    }
    scene.add(group);
    built.set(scene, (entry = { level, group, doors }));
  }
  for (const { mesh, piece } of entry.doors) {
    const { dx, dy } = doorShift(piece, view.signals?.has(piece.door!.signalFrom) ? 1 : 0);
    mesh.position.set(piece.x + dx, -(piece.y + dy), piece.z ?? 0);
  }
}
