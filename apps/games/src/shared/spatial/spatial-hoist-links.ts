import type { Vector, World } from '@dimforge/rapier3d-deterministic-compat';
import { hoistPair, hoistPort, isHoist, type HoistSide } from '../machine-hoist-rules.ts';
import { hoistTotal, strandRoom } from '../machine-hoist-room.ts';
import { PPM } from '../machine-physics-scale.ts';
import { distance } from '../machine-realm.ts';
import { PARTS, type Body, type Link } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { conjugate, rotate, subtract } from './spatial-pose.ts';

type Strand = { load: string; from: Vector };
/** One rope over a block, in metres. `tension` is its lasting pull a tick, in N s. */
export type Hoist = {
  strands: readonly [Strand, Strand];
  ratio: number;
  total: number;
  slack: boolean;
  tension?: number;
  drift: number;
};

const hoists = new WeakMap<Body[], Hoist[]>();
/** The hoists of a run. They keep the lengths of its start, which a restored world no longer shows. */
export const hoistsOf = (items: Body[]): readonly Hoist[] => hoists.get(items) ?? [];

/** Hangs two loose loads on each complete hoist, in block ID order. */
export function connectSpatialHoists(
  R: RapierApi,
  world: World,
  entries: SpatialEntry[],
  items: Body[],
  links: Link[],
) {
  const parts = new Map(items.map((item) => [item.id, item]));
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const found = entries.flatMap((block): Hoist[] => {
    const { model } = block;
    const pair = isHoist(model) && hoistPair(model, parts, links);
    const a = pair && byId.get(pair.left.to);
    const b = pair && byId.get(pair.right.to);
    if (!a || !b || !a.body.isDynamic() || !b.body.isDynamic()) return [];
    const port = (side: HoistSide): Vector => {
      const { x, y, z } = hoistPort(model, side);
      return { x: x / PPM, y: y / PPM, z: z / PPM };
    };
    const strands = [
      { load: a.model.id, from: port('hoistLeft') },
      { load: b.model.id, from: port('hoistRight') },
    ] as const;
    const left = distance(a.body.worldCom(), strands[0].from);
    const right = distance(b.body.worldCom(), strands[1].from);
    // A load at the block holds the other one, however hard it pulls.
    const room = strandRoom(model, a.model, b.model, left, right);
    for (const [i, { body }] of [a, b].entries()) {
      const at = rotate(conjugate(block.body.rotation()), subtract(strands[i]!.from, block.body.translation()));
      world.createImpulseJoint(R.JointData.rope(room[i]!, at, body.localCom()), block.body, body, true);
    }
    const { hoistRatio: ratio = 1, hoistSlack } = PARTS[model.kind];
    return [{ strands, ratio, total: hoistTotal(model, left, right), slack: !!hoistSlack, drift: 0 }];
  });
  hoists.set(items, found);
}
