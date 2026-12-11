import { fixtureSegment, type FixtureBox } from './machine-compound-geometry.ts';

/** Inner channel width: a 44 px ball passes with room to spare. */
export const PIPE_BORE = 52;
export const PIPE_WALL = 8;
const HALF = PIPE_BORE / 2 + PIPE_WALL / 2;

/** Two walls of a straight run, centred on the part. */
export function straightPipe(length: number): FixtureBox[] {
  return [-HALF, HALF].map((y) => ({ x: 0, y, w: length, h: PIPE_WALL, angle: 0 }));
}

// The corner where the wall offset by `side` meets the turned leg's wall.
function corner(turn: number, side: number) {
  const nx = -Math.sin(turn) * side * HALF;
  const ny = Math.cos(turn) * side * HALF;
  const t = (side * HALF - ny) / Math.sin(turn);
  return { x: nx + t * Math.cos(turn), y: side * HALF, end: { x: nx, y: ny } };
}

/**
 * A bend: the channel comes in along +x from the left and leaves turned by
 * `turn` radians (clockwise on screen). Both legs are `leg` px long.
 */
export function bentPipe(turn: number, leg: number): FixtureBox[] {
  const dx = Math.cos(turn) * leg;
  const dy = Math.sin(turn) * leg;
  const outer = corner(turn, -1);
  // A slanted plate across the outer corner turns a ball instead of stopping it dead.
  const r = PIPE_BORE * 0.6 * Math.sin(turn);
  const chamfer = fixtureSegment(
    outer.x - r,
    outer.y,
    outer.x + Math.cos(turn) * r,
    outer.y + Math.sin(turn) * r,
    PIPE_WALL,
  );
  const walls = [-1, 1].flatMap((side) => {
    const c = corner(turn, side);
    return [
      fixtureSegment(-leg, side * HALF, c.x, c.y, PIPE_WALL),
      fixtureSegment(c.x, c.y, c.end.x + dx, c.end.y + dy, PIPE_WALL),
    ];
  });
  return [...walls, chamfer];
}

/** A straight run with a branch dropping out of its middle. */
export function teePipe(length: number, branch: number): FixtureBox[] {
  const side = (length / 2 - HALF) / 2;
  return [
    { x: 0, y: -HALF, w: length, h: PIPE_WALL, angle: 0 },
    { x: -(HALF + side), y: HALF, w: length / 2 - HALF, h: PIPE_WALL, angle: 0 },
    { x: HALF + side, y: HALF, w: length / 2 - HALF, h: PIPE_WALL, angle: 0 },
    { x: -HALF, y: HALF + branch / 2, w: PIPE_WALL, h: branch, angle: 0 },
    { x: HALF, y: HALF + branch / 2, w: PIPE_WALL, h: branch, angle: 0 },
  ];
}

/** An open-top cup: floor and two side walls, `wall` px thick. */
export function cup(w: number, h: number, wall: number, lid = false): FixtureBox[] {
  const sides = [-1, 1].map((s) => ({ x: s * (w / 2 - wall / 2), y: 0, w: wall, h, angle: 0 }));
  const caps = lid ? [-1, 1] : [1];
  return [...sides, ...caps.map((s) => ({ x: 0, y: s * (h / 2 - wall / 2), w, h: wall, angle: 0 }))];
}
