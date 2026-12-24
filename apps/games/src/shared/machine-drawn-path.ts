import { sub, type V3 } from './machine-tunnel-frame.ts';
import { compileStrokeMesh, type StrokeMesh } from './spatial-stroke/stroke-mesh.ts';

/** Points of a chute drawn through a spatial world, as offsets from the first one. */
export type DrawnPath = [number, number, number][];
/** The swept solid and its centreline around its own centre, which is the part's `x, y, z`. */
export type DrawnMesh = StrokeMesh & { half: V3; centre: V3; track: V3[] };

/** A brass ball fits between the rims. */
export const CHUTE = { kind: 'chute', width: 64, wall: 6, rimHeight: 20 } as const;
export const MAX_PATH_POINTS = 16;
/** Every chute is a triangle mesh in the solver, so one design holds only this many. */
export const MAX_DRAWN_PARTS = 24;
/** What the Place button and the keyboard put down before anything is drawn. */
export const DEFAULT_PATH: DrawnPath = [
  [0, 0, 0],
  [240, 60, 0],
];
const REACH = 32768;

const isPoint = (value: unknown) =>
  Array.isArray(value) && value.length === 3 && value.every((n) => Number.isFinite(n) && Math.abs(n) <= REACH);

function centred({ vertices, indices }: StrokeMesh, track: readonly V3[]): DrawnMesh {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vertices.length; i++) {
    min[i % 3] = Math.min(min[i % 3], vertices[i]);
    max[i % 3] = Math.max(max[i % 3], vertices[i]);
  }
  const centre: V3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const half: V3 = [max[0] - centre[0], max[1] - centre[1], max[2] - centre[2]];
  return {
    vertices: vertices.map((v, i) => v - centre[i % 3]),
    indices,
    half,
    centre,
    track: track.map((point) => sub(point, centre)),
  };
}

export type PathFailure = 'points' | 'bend';
type Built = { mesh: DrawnMesh } | { failure: PathFailure };
const built = new WeakMap<object, Built>();

function build(path: unknown): Built {
  if (!Array.isArray(path) || path.length < 2 || path.length > MAX_PATH_POINTS || !path.every(isPoint))
    return { failure: 'points' };
  const nodes = (path as DrawnPath).map(([x, y, z]) => ({ x, y, z, roll: 0 }));
  const compiled = compileStrokeMesh({ version: 1, profile: 'chute', nodes }, CHUTE);
  if (compiled.ok)
    return {
      mesh: centred(
        compiled.mesh,
        compiled.path.samples.map(({ point }) => point),
      ),
    };
  return { failure: compiled.reason === 'short-link' || compiled.reason === 'reverse' ? 'bend' : 'points' };
}

function result(path: DrawnPath): Built {
  let found = built.get(path);
  if (!found) built.set(path, (found = build(path)));
  return found;
}

/** Physics, rendering, picking and overlap checks all read this one solid. */
export function drawnMesh(path: DrawnPath): DrawnMesh | undefined {
  const found = result(path);
  return 'mesh' in found ? found.mesh : undefined;
}

/** Why a path makes no chute: too few points, or a bend its links leave no room for. */
export function pathFailure(path: DrawnPath): PathFailure | undefined {
  const found = result(path);
  return 'failure' in found ? found.failure : undefined;
}

export const isDrawnPath = (value: unknown): value is DrawnPath =>
  Array.isArray(value) && drawnMesh(value as DrawnPath) !== undefined;

/** A drawn part always carries its path, and no other part does. */
export const validPath = (drawn: boolean | undefined, path: unknown) =>
  drawn ? isDrawnPath(path) : path === undefined;

export const copyPath = (path: DrawnPath): DrawnPath => path.map(([x, y, z]) => [x, y, z]);
