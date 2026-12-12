import { InstancedMesh, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PARTS } from '../src/shared/machine.ts';
import { WorkshopScene } from '../src/kinetic/scene.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

function bytes(geometry: BufferGeometry) {
  return (
    Object.values(geometry.attributes).reduce((total, attribute) => total + attribute.array.byteLength, 0) +
    (geometry.index?.array.byteLength ?? 0)
  );
}

export function checkIndexedModel() {
  const scene = new WorkshopScene(
    document.body,
    () => {
      throw Error('Indexed model context lost');
    },
    'high',
  );
  const { w, h } = PARTS.crate;
  const previous = new RoundedBoxGeometry(w, h, 15, 3, Math.min(3, w / 4, h / 4, 15 / 4));
  try {
    scene.setVisible(true);
    scene.render([part('indexed-crate', 'crate', 100, 100)], {
      width: 320,
      height: 240,
      scale: 1,
      ox: 0,
      oy: 0,
      yaw: 0.35,
      pitch: 0.25,
    });
    const body = scene.scene.children.find(
      (node): node is InstancedMesh => node instanceof InstancedMesh && node.instanceColor !== null,
    )!;
    const geometry = body.geometry;
    const before = bytes(previous);
    const after = bytes(geometry);
    if (geometry.index?.count !== previous.getAttribute('position').count || after >= before)
      throw Error('Indexed crate geometry did not retain triangles and reduce attribute bytes');
    const gl = scene.canvas.getContext('webgl2');
    if (!gl || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Indexed model WebGL error');
    return {
      previousVertices: previous.getAttribute('position').count,
      indexedVertices: geometry.getAttribute('position').count,
      triangles: geometry.index.count / 3,
      previousBytes: before,
      indexedBytes: after,
    };
  } finally {
    previous.dispose();
    scene.dispose();
  }
}
