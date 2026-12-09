import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { hoistPort, isHoistType } from '../shared/machine-hoist-rules.ts';

// Visible sag depth, in pixels, for one strand of a slack pulley block. The
// loose length is the saved rope total minus the strands currently in use.
export function hoistSag(hoist: Part, links: readonly Link[], current: ReadonlyMap<string, Part>) {
  const spec = PARTS[hoist.kind];
  if (!spec.hoistSlack) return 0;
  const ratio = spec.hoistRatio ?? 1;
  let loose = spec.hoistSlack;
  for (const link of links) {
    if (link.from !== hoist.id || !isHoistType(link.type)) continue;
    const load = current.get(link.to);
    if (!load) return 0;
    const port = hoistPort(hoist, link.type);
    const used = link.length - Math.hypot(load.x - port.x, load.y - port.y);
    loose += link.type === 'hoistRight' ? ratio * used : used;
  }
  return Math.max(0, Math.min(60, loose / (1 + ratio) / 2));
}
