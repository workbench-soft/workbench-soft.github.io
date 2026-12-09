import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PartSpec } from '../shared/machine-materials.ts';

export function rotorGeometry(spec: PartSpec) {
  const radius = spec.w / 2;
  const pieces: BufferGeometry[] = [
    new TorusGeometry(radius * 0.72, 2, 8, 32),
    new CylinderGeometry(6, 6, 7, 20).rotateX(Math.PI / 2),
  ];
  if (spec.clutch) pieces.push(new TorusGeometry(13, 3, 8, 24));
  if (spec.clutchTorque !== undefined) {
    const pads = spec.clutchTorque >= 24 ? 6 : 3;
    for (let i = 0; i < pads; i++) {
      pieces.push(new BoxGeometry(8, 5, 6).translate(0, 16.5, 2).rotateZ((i * Math.PI * 2) / pads));
    }
  }
  const toothed = spec.transmission === 'gear' || !!spec.ratchet;
  const count = spec.ratchet ? Math.round((Math.PI * 2) / spec.ratchet) : toothed ? Math.round(spec.w / 5) : 4;
  for (let i = 0; i < count; i++) {
    const length = toothed ? 7 : radius * 0.55;
    pieces.push(new BoxGeometry(5, length, 5).translate(0, radius - length / 2, 0).rotateZ((i * Math.PI * 2) / count));
  }
  const merged = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return merged;
}
