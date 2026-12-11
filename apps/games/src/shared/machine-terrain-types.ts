import type { Kind } from './machine.ts';
import type { Quat } from './machine-space.ts';

// W17 terrain model. Planar levels use x, y and a; spatial levels (W16) add z
// toward the camera and a unit quaternion q = [x, y, z, w] that wins over a.
export const TERRAIN_VERSION = 1;
export const TERRAIN_LIMIT = 96;
export const ZONE_LIMIT = 32;
export const SOCKET_LIMIT = 16;
export const TUNNEL_LIMIT = 4;
export const TUNNEL_PATH_LIMIT = 16;

export type Pose = { x: number; y: number; z?: number; a?: number; q?: Quat };
export type Size = { w: number; h: number; d?: number };
// Brick breaks and wood burns under W18 blasts; dirt soaks up bounce and roll.
export const TERRAIN_MATERIAL_NAMES = ['stone', 'brick', 'wood', 'dirt', 'metal', 'rubber'] as const;
export type TerrainMaterial = (typeof TERRAIN_MATERIAL_NAMES)[number];
export type TerrainShape = 'box' | 'ramp' | 'arc' | 'polygon';

// box: w x h centred on the pose. ramp: right triangle, slope from the lower
// left to the upper right corner of its w x h box. arc: a quarter ring whose
// outer radius is w and thickness h, sweeping clockwise from angle a.
// polygon: convex outline in local coordinates around the pose.
export type TerrainPiece = Pose & {
  id: string;
  shape: TerrainShape;
  size: Size;
  points?: readonly (readonly [number, number])[];
  material: TerrainMaterial;
  // A11: the piece slides open while the source part sends a signal.
  door?: { signalFrom: string };
};

export type ZoneKind = 'noBuild' | 'buildOnly' | 'hazard' | 'gate';
export type Zone = Pose & {
  id: string;
  kind: ZoneKind;
  size: Size;
  // Gate order for A08, from 1.
  order?: number;
  // Kinds a buildOnly zone accepts; absent means any kind.
  accepts?: readonly Kind[];
};

export type Socket = Pose & { id: string; accepts: readonly Kind[]; required?: boolean };

// left and right are the walls beside the path in the drawing plane, seen
// along the direction of travel. top is the face toward the camera and bottom
// the far face; both exist only in spatial levels.
export type NicheSide = 'left' | 'right' | 'top' | 'bottom';
export type TunnelNiche = {
  // Distance along the path from its first point.
  at: number;
  side: NicheSide;
  depth: number;
  accepts: readonly Kind[];
  // Opening length along the path, default 56.
  width?: number;
  // Part angle relative to the path direction, default 0.
  a?: number;
  required?: boolean;
};

export type TunnelPreset = {
  id: string;
  // Centre line of straight segments; an arc is written as short segments.
  path: readonly Pose[];
  // h is the clear gap across the path in the drawing plane, w the clear depth.
  inner: { w: number; h: number };
  wall: number;
  material?: TerrainMaterial;
  niches?: readonly TunnelNiche[];
  open?: 'top' | 'none';
};

export type Adjustable = {
  partId: string;
  dof: 'rotate' | 'slide';
  // Radians for rotate; units along the part's own x axis for slide.
  min: number;
  max: number;
};

export type HoleFields = {
  radius?: number;
  depth?: number;
  settleTicks?: number;
  z?: number; // Depth of the cup in a spatial level; it then gets a front and a back wall.
};

export type LevelTerrain = {
  terrainVersion?: typeof TERRAIN_VERSION;
  terrain?: readonly TerrainPiece[];
  tunnels?: readonly TunnelPreset[];
  zones?: readonly Zone[];
  sockets?: readonly Socket[];
  buildOnlyInZones?: boolean;
  mustUseAll?: boolean;
  adjustable?: readonly Adjustable[];
};
