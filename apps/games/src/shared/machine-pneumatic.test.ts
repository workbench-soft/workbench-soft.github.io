import { circuit, part } from './machine-pneumatic-fixture.ts';
import { describe, expect, it } from 'vitest';
import { bodies, PARTS, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { makeConnection } from './machine-wires.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { partPorts } from './machine-ports.ts';
import { resolveBlueprintPorts } from './machine-link-ports.ts';
import { pneumaticNetwork } from './machine-pneumatic-network.ts';
import { replayRun } from './machine-replay.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';

describe('Pneumatic pressure circuits', () => {
  it('uses distinct typed air ports, saves hoses, and rejects malformed imports and reversed hoses', () => {
    const design = circuit();
    expect(design.links.map((link) => link.type)).toEqual(['hose', 'hose', 'wire']);
    expect(resolveBlueprintPorts(design).unresolved).toEqual([]);
    expect(
      partPorts('airValve')
        .filter((port) => port.channel === 'pneumatic')
        .map((port) => port.id),
    ).toEqual(['air-in', 'air-out']);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    const broken = structuredClone(design);
    broken.links[0].length = 721;
    expect(decodeBlueprintRecord({ schemaVersion: 1, design: broken })).toBeUndefined();
    [broken.links[0].from, broken.links[0].to] = [broken.links[0].to, broken.links[0].from];
    expect(mechanicalRunIssue(broken, -1)).toMatch(/air hoses/);
  });
  it('vents closed valves, rejects duplicate inlets, and enforces four output hoses and distance', () => {
    const design = circuit();
    const evaluate = pneumaticNetwork(design.parts, design.links);
    expect(evaluate(new Set(['valve'])).get('piston')).toBe(120);
    expect(evaluate(new Set()).get('piston')).toBe(0);
    expect(makeConnection(design.parts[0], design.parts[2], design.links, -1, 'duplicate')).toBeUndefined();
    const source = part('source', 'airCompressor', 0);
    const links: Blueprint['links'] = [];
    for (let i = 0; i < 4; i++)
      links.push(makeConnection(source, part('p-' + i, 'pneumaticPiston', 100 + i * 40), links, -1, 'hose-' + i)!);
    expect(makeConnection(source, part('fifth', 'pneumaticPiston', 400), links, -1, 'fifth')).toBeUndefined();
    expect(makeConnection(source, part('far', 'pneumaticPiston', 721), [], -1, 'far')).toBeUndefined();
  });
  it('rejects valve loops and missing source pressure deterministically', () => {
    const a = part('a', 'airValve', 0),
      b = part('b', 'airValve', 100),
      c = part('c', 'airValve', 200);
    const links = [makeConnection(a, b, [], -1, 'ab')!];
    links.push(makeConnection(b, c, links, -1, 'bc')!);
    expect(makeConnection(c, a, links, -1, 'ca')).toBeUndefined();
    expect(pneumaticNetwork([c, a, b], links)(new Set(['a', 'b', 'c'])).get('c')).toBe(0);
  });
  it('extends only under pressure, respects travel, vents and returns, and resets/replays exactly', () => {
    const design = circuit();
    const live = bodies(design),
      off = bodies(circuit(false));
    for (let tick = 0; tick < 150; tick++) {
      step(live, design.links);
      step(off, design.links);
    }
    expect(live[2].x).toBeGreaterThan(348);
    expect(live[2].x).toBeLessThan(351);
    expect(off[2].x).toBeCloseTo(200, 4);
    expect(replayRun(design, -1, 150)).toEqual(live);
    live[3].switchOn = false;
    for (let tick = 0; tick < 300; tick++) step(live, design.links);
    expect(live[2].x).toBeLessThan(205);
    expect(bodies(design)[2].x).toBe(200);
    expect(physicsResourceUsage(live)).toMatchObject({ bodies: 5, constraints: 1 });
  });
  it('higher pressure produces greater initial acceleration within finite force and shape bounds', () => {
    const low = circuit(),
      high = circuit();
    high.parts[0].kind = 'strongCompressor';
    const lowLive = bodies(low),
      highLive = bodies(high);
    step(lowLive, low.links);
    step(highLive, high.links);
    expect(highLive[2].vx).toBeGreaterThan(lowLive[2].vx * 1.5);
    expect(highLive[2].vx).toBeLessThanOrEqual(100.1);
    for (const kind of ['airCompressor', 'strongCompressor', 'airValve', 'pneumaticPiston', 'pneumaticLift'] as const)
      expect(physicalSpecError(PARTS[kind])).toBeUndefined();
    expect(physicalSpecError({ ...PARTS.airCompressor, pneumatic: { role: 'source', pressure: Infinity } })).toBe(
      'air pressure',
    );
  });
});
