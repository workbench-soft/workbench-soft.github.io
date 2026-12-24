import { Mesh, MeshBasicMaterial, TorusGeometry } from 'three';
import { AXES, type Axis } from './types.ts';

const RING_COLORS: Record<Axis, string> = { x: '#e5534b', y: '#57ab5a', z: '#539bf5' };

/** One ring per axis around the selected part; dragging it turns the part. */
export const turnRings = () =>
  AXES.map((axis) => {
    const ring = new Mesh(new TorusGeometry(1, 0.035, 8, 64), new MeshBasicMaterial({ color: RING_COLORS[axis] }));
    if (axis === 'x') ring.rotation.y = Math.PI / 2;
    if (axis === 'y') ring.rotation.x = Math.PI / 2;
    ring.userData.axis = axis;
    return ring;
  });
