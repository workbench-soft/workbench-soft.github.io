import { hasSignalOutput } from '../machine-ports.ts';
import { winchSpool } from '../machine-reversible-winch.ts';
import { hasState } from '../machine-part-state.ts';
import { ropeEndpoints, validRopePose } from '../machine-rope-rules.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { effectiveWinch } from '../machine-winch-settings.ts';
import { PARTS, STEP, type Body, type Link } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';

/** Each winch reels its rope in with a bounded pull. A reversible one follows its wire. */
export function spatialWinches(entries: SpatialEntry[], items: Body[], links: Link[]) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const kindOf = (id: string) => byId.get(id)?.model.kind;
  const used = new Set<string>();
  const winches = links
    .filter(({ type }) => type === 'rope')
    .toSorted((a, b) => (a.id < b.id ? -1 : 1))
    .flatMap((link) => {
      const a = byId.get(link.from)?.model;
      const b = byId.get(link.to)?.model;
      if (!a || !b || !validRopePose(a, b, link.length)) return [];
      const [anchor, load] = ropeEndpoints(a, b)!;
      const spec = PARTS[anchor.kind].winch;
      if (!spec || used.has(anchor.id)) return [];
      used.add(anchor.id);
      const wired = links.some(({ type, from, to }) => {
        const source = kindOf(from);
        return type === 'wire' && to === anchor.id && !!source && hasSignalOutput(source);
      });
      const direction = () => (!spec.payout ? -1 : !wired ? 0 : hasSignal(items, anchor.id) ? -1 : 1);
      const spool = winchSpool(effectiveWinch(anchor, spec), link.length);
      return [
        {
          ends: [anchor.id, load.id],
          drum: byId.get(anchor.id)!.body,
          load: byId.get(load.id)!.body,
          spool,
          direction,
        },
      ];
    });
  return () => {
    for (const { ends, drum, load, spool, direction } of winches) {
      if (ends.every((id) => hasState(items, id, 'cut'))) continue;
      const a = drum.worldCom();
      const b = load.worldCom();
      const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
      const distance = Math.hypot(d.x, d.y, d.z);
      if (distance < 0.001) continue;
      const v = load.linvel();
      const pull = spool(distance, (v.x * d.x + v.y * d.y + v.z * d.z) / distance, direction());
      const k = (-pull * STEP) / distance;
      if (pull > 0) load.applyImpulse({ x: k * d.x, y: k * d.y, z: k * d.z }, true);
    }
  };
}
