import {
  DynamicDrawUsage,
  type BufferGeometry,
  type Color,
  type InstancedBufferAttribute,
  type InstancedMesh,
  type Matrix4,
} from 'three';

const matrices = new WeakSet<InstancedMesh>();
const tints = new WeakSet<InstancedMesh>();
const geometry = new WeakMap<InstancedMesh, BufferGeometry>();

/** Compare the values Three stores in Float32 buffers, not the original doubles. */
export function writeInstanceMatrix(mesh: InstancedMesh, index: number, matrix: Matrix4) {
  const array = mesh.instanceMatrix.array;
  const offset = index * 16;
  for (let i = 0; i < 16; i++) {
    if (array[offset + i] === Math.fround(matrix.elements[i]!)) continue;
    mesh.setMatrixAt(index, matrix);
    matrices.add(mesh);
    return;
  }
}

export function writeInstanceColor(mesh: InstancedMesh, index: number, color: Color) {
  const array = mesh.instanceColor?.array;
  const offset = index * 3;
  if (
    array &&
    array[offset] === Math.fround(color.r) &&
    array[offset + 1] === Math.fround(color.g) &&
    array[offset + 2] === Math.fround(color.b)
  )
    return;
  mesh.setColorAt(index, color);
  tints.add(mesh);
}

/** Three uploads the full allocation when no explicit range is present. */
function uploadPrefix(attribute: InstancedBufferAttribute, count: number, changed: boolean) {
  // A culled mesh may still have a pending upload. Leave that range intact until
  // Three consumes it, unless a changed prefix replaces it or the mesh is empty.
  if (count && !changed) return;
  attribute.clearUpdateRanges();
  if (!count) return;
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

/** Update changed active prefixes and recompute bounds only when they can change. */
export function flushInstances(mesh: InstancedMesh, count: number) {
  const resized = mesh.count !== count;
  const moved = matrices.delete(mesh);
  const recolored = tints.delete(mesh);
  const lod = geometry.get(mesh) !== mesh.geometry;
  geometry.set(mesh, mesh.geometry);
  mesh.count = count;
  mesh.visible = count > 0;
  if (count && (resized || moved || lod)) mesh.computeBoundingSphere();
  uploadPrefix(mesh.instanceMatrix, count, resized || moved);
  const colors = mesh.instanceColor;
  if (colors) {
    if (colors.usage !== DynamicDrawUsage) colors.setUsage(DynamicDrawUsage);
    uploadPrefix(colors, count, resized || recolored);
  }
}
