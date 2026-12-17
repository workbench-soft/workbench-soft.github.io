import { ExtrudeGeometry, Mesh, MeshStandardMaterial, Shape, type Scene } from 'three';
import type { TerrainMaterial, TerrainPiece } from '../shared/machine-terrain-types.ts';
import { terrainPolygons } from '../shared/machine-terrain-geometry.ts';
import { quatToRender } from './spatial/types.ts';

const COLORS: Record<TerrainMaterial, number> = {
  stone: 0x6b7380,
  brick: 0x8c4536,
  wood: 0x8a6238,
  dirt: 0x6a5238,
  metal: 0x6d8b9a,
  rubber: 0x4a3c4d,
};
const DEPTH = 48;
export type Look = { solid: MeshStandardMaterial; clear: MeshStandardMaterial };
const looks = new WeakMap<Scene, Map<TerrainMaterial, Look>>();

export function look(scene: Scene, kind: TerrainMaterial): Look {
  const map = looks.get(scene) ?? new Map<TerrainMaterial, Look>();
  looks.set(scene, map);
  let found = map.get(kind);
  if (!found) {
    const solid = new MeshStandardMaterial({ color: COLORS[kind] });
    const clear = new MeshStandardMaterial({ color: COLORS[kind], transparent: true, opacity: 0.25 });
    clear.depthWrite = false;
    map.set(kind, (found = { solid, clear }));
  }
  return found;
}

// One extruded mesh per wall piece, in three's y-up space. A spatial piece turns by its quaternion.
export function pieceMesh(scene: Scene, piece: TerrainPiece) {
  const outline = piece.q ? { ...piece, x: 0, y: 0, a: 0 } : piece;
  const shapes = terrainPolygons(outline).map((poly) => {
    const shape = new Shape();
    const [ox, oy] = piece.q ? [0, 0] : [piece.x, piece.y];
    poly.forEach(([x, y], i) => (i ? shape.lineTo(x - ox, oy - y) : shape.moveTo(x - ox, oy - y)));
    return shape;
  });
  const depth = piece.size.d ?? DEPTH;
  const geometry = new ExtrudeGeometry(shapes, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  const mesh = new Mesh(geometry, look(scene, piece.material).solid);
  mesh.position.set(piece.x, -piece.y, piece.z ?? 0);
  if (piece.q) mesh.quaternion.set(...quatToRender(piece.q));
  mesh.receiveShadow = true;
  mesh.userData.material = piece.material;
  return mesh;
}

/** Releases both material variants owned by this scene, not other scenes. */
export function disposeTerrainLooks(scene: Scene) {
  for (const { solid, clear } of looks.get(scene)?.values() ?? []) {
    solid.dispose();
    clear.dispose();
  }
  looks.delete(scene);
}
