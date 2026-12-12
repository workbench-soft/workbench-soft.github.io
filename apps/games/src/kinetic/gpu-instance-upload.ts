import { DynamicDrawUsage, type InstancedBufferAttribute, type InstancedMesh } from 'three';

/** Three uploads the full allocation when no explicit range is present. */
function uploadPrefix(attribute: InstancedBufferAttribute, count: number) {
  attribute.clearUpdateRanges();
  if (!count) return;
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

/** Update only the active contiguous prefix, not the reserved instance capacity. */
export function flushInstances(mesh: InstancedMesh, count: number) {
  mesh.count = count;
  mesh.visible = count > 0;
  // Instance poses and LOD may change every frame; never cull against stale bounds.
  if (count) mesh.computeBoundingSphere();
  uploadPrefix(mesh.instanceMatrix, count);
  const colors = mesh.instanceColor;
  if (colors) {
    // setColorAt lazily creates the attribute; configure usage before its first upload.
    if (colors.usage !== DynamicDrawUsage) colors.setUsage(DynamicDrawUsage);
    uploadPrefix(colors, count);
  }
}
