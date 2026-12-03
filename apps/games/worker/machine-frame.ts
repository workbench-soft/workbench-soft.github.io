import { PARTS, type Body } from '../src/shared/machine.ts';

export function framePoses(live: Body[]) {
  return live
    .filter((body) => {
      const spec = PARTS[body.kind];
      return !spec.fixed || spec.motor !== undefined || !!spec.transmission;
    })
    .map((body) => [
      body.id,
      Math.round(body.x * 10) / 10,
      Math.round(body.y * 10) / 10,
      Math.round(body.a * 1000) / 1000,
    ]);
}
