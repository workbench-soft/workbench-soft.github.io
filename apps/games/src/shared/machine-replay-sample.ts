import type { Body } from './machine.ts';

// The worker transfers Float32 samples. Finite doubles that overflow that format must fail too.
export function finiteReplayBody(body: Body) {
  return (
    Number.isFinite(Math.fround(body.x)) &&
    Number.isFinite(Math.fround(body.y)) &&
    Number.isFinite(Math.fround(body.a)) &&
    Number.isFinite(Math.fround(body.vx)) &&
    Number.isFinite(Math.fround(body.vy)) &&
    Number.isFinite(Math.fround(body.spin))
  );
}
