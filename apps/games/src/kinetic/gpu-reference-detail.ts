import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { familyOf } from './gpu-model-family.ts';
import { modelFasteners } from './model-fasteners.ts';
import { merge } from './gpu-model-shapes.ts';

function dominoDetail(): BufferGeometry {
  const { w, h } = PARTS.domino;
  const groove = new BoxGeometry(w * 0.62, 1.4, 0.8).translate(0, 0, -1.6);
  const marks = [-1, 1].map((side) =>
    new CylinderGeometry(2.6, 2.6, 1, 12)
      .rotateX(Math.PI / 2)
      .translate(0, side * h * 0.3, -1.4),
  );
  return merge([groove, ...marks]);
}

function boltHead(x: number, y: number) {
  return new CylinderGeometry(2.6, 2.6, 1.8, 12)
    .rotateX(Math.PI / 2)
    .translate(x, y, -0.9);
}

function terminalPost(x: number, y: number) {
  const stem = new CylinderGeometry(3.4, 4.2, 5.5, 12)
    .rotateX(Math.PI / 2)
    .translate(x, y, 0.75);
  const cap = new CylinderGeometry(4.3, 4.3, 1.4, 12)
    .rotateX(Math.PI / 2)
    .translate(x, y, 4.2);
  return [stem, cap];
}

export function referenceDetailGeometry(kind: Kind): BufferGeometry | undefined {
  if (kind === 'domino') return dominoDetail();
  const points = modelFasteners(kind);
  if (!points.length) return;
  const circuit = familyOf(kind) === 'circuit';
  const pieces = points.flatMap(([x, y]) => (circuit ? terminalPost(x, y) : [boltHead(x, y)]));
  return merge(pieces);
}
