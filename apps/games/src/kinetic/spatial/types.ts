/** Physics frame: x right, y down (gravity is +y, as in the planar world), z toward the camera. */
export type Vec3 = readonly [number, number, number];
/** Unit quaternion `[x, y, z, w]`, the layout of the S3D01 part field q. */
export type Quat = readonly [number, number, number, number];
export type Axis = 'x' | 'y' | 'z';
export const AXES: readonly Axis[] = ['x', 'y', 'z'];
export const IDENTITY: Quat = [0, 0, 0, 1];

/** S3D01 start value for the ±z bound; switch to the shared constant once S3D01 is on main. */
export const SPATIAL_DEPTH = 2048;

export const SPATIAL_VIEWS = ['perspective', 'front', 'top', 'side'] as const;
export type SpatialView = (typeof SPATIAL_VIEWS)[number];

/** Physics axes a drag moves along; perspective slides on the floor plane and the height handle sets y. */
export const DRAG_AXES: Record<SpatialView, readonly [Axis, Axis]> = {
  perspective: ['x', 'z'],
  front: ['x', 'y'],
  top: ['x', 'z'],
  side: ['z', 'y'],
};

/** Three.js draws the physics frame with y flipped, so the board's up is +y on screen. */
export const toRender = ([x, y, z]: Vec3): Vec3 => [x, -y, z];
/** The same reflection applied to a rotation: a planar angle `a` turns by `-a` on screen, as before. */
export const quatToRender = ([x, y, z, w]: Quat): Quat => [-x, y, -z, w];
