import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { bodies, type Blueprint, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { makeRope, ropeEndpoints } from './machine-rope-rules.ts';
import { cablePorts } from './machine-cable-ports.ts';

const link = (design: Blueprint, from: string, to: string) =>
  applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);

function chain(kind: 'chainBead' | 'heavyChainLink', extra: Part[] = []) {
  const beads = [1, 2, 3, 4].map((i) => part('b' + i, kind, 400 + 40 * i, 100));
  const design: Blueprint = { parts: [part('anchor', 'ropeAnchor', 400, 100), ...beads, ...extra], links: [] };
  ['anchor', 'b1', 'b2', 'b3'].forEach((from, i) => expect(link(design, from, 'b' + (i + 1))).toBe(true));
  return { design, live: bodies(design) };
}

describe('W03 articulated bead chains', () => {
  it('give each bead one anchor port and one load port', () => {
    expect(cablePorts('chainBead').map((port) => port.direction)).toEqual(['anchor', 'load']);
  });

  it('prefer a fixed anchor and link beads in selection order', () => {
    const anchor = part('a', 'ropeAnchor', 0, 0);
    const first = part('b1', 'chainBead', 40, 0);
    const second = part('b2', 'chainBead', 80, 0);
    expect(ropeEndpoints(first, anchor)).toEqual([anchor, first]);
    expect(ropeEndpoints(first, second)).toEqual([first, second]);
  });

  it('reject links longer than the pitch, reverse duplicates and a second outgoing link', () => {
    const [a, b, far] = [part('b1', 'chainBead', 0, 0), part('b2', 'chainBead', 44, 0), part('b3', 'chainBead', 0, 60)];
    expect(makeRope(a, far, [], 9, 'x')).toBeUndefined();
    const first = makeRope(a, b, [], 9, 'ab')!;
    expect(first.length).toBe(44);
    expect(makeRope(b, a, [first], 9, 'ba')).toBeUndefined();
    expect(makeRope(a, part('b4', 'chainBead', 0, 44), [first], 9, 'ac')).toBeUndefined();
  });

  it('swings down without stretching any link beyond its saved length', () => {
    const { design, live } = chain('heavyChainLink');
    const byId = new Map(live.map((body) => [body.id, body]));
    for (let tick = 0; tick < 240; tick++) {
      step(live, design.links);
      for (const l of design.links) {
        const [from, to] = [byId.get(l.from)!, byId.get(l.to)!];
        expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeLessThan(l.length + 2);
      }
    }
    expect(byId.get('b4')!.y).toBeGreaterThan(160);
  });

  it('collides bead by bead: a wall in the swing path stops the end bead', () => {
    const { design, live } = chain('chainBead', [part('wall', 'wall', 470, 260)]);
    let minX = Infinity;
    for (let tick = 0; tick < 180; tick++) {
      step(live, design.links);
      if (live[4].y > 200) minX = Math.min(minX, live[4].x);
    }
    expect(minX).toBeGreaterThan(470);
  });
});
