import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Link } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { makeConnection } from './machine-wires.ts';
import { pneumaticRunIssue } from './machine-pneumatic-rules.ts';
import { pneumaticNetwork } from './machine-pneumatic-network.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { PNEUMATIC_MISSIONS } from './machine-authored-pneumatics.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';

const hose = (from: string, to: string): Link => ({ id: from + '-' + to, type: 'hose', from, to, length: 100 });
const chain = (): Blueprint => ({
  parts: [
    part('source', 'airCompressor', 0, 100),
    part('a', 'airValve', 100, 100),
    part('b', 'airValve', 200, 100),
    part('piston', 'pneumaticPiston', 300, 100),
  ],
  links: [hose('source', 'a'), hose('a', 'b'), hose('b', 'piston')],
});

describe('Pneumatic independent acceptance', () => {
  it.each([
    ['reversed hose', [hose('a', 'source')]],
    ['two hoses into one inlet', [hose('source', 'piston')]],
    ['cyclic valves', [hose('b', 'a')]],
    ['cylinder used as an output', [hose('piston', 'source')]],
    ['missing endpoint', [hose('unknown', 'piston')]],
  ] as const)('rejects an imported %s before Run', (_name, added) => {
    const design = chain();
    design.links.push(...added);
    expect(pneumaticRunIssue(design, 20)).toMatch(/air hoses/);
  });

  it('rejects malformed hose values and named electrical ports at the persistence boundary', () => {
    for (const invalid of [NaN, Infinity, -1, 0, 721]) {
      const design = chain();
      design.links[0].length = invalid;
      expect(decodeBlueprintRecord({ schemaVersion: 1, design })).toBeUndefined();
    }
    const design = chain();
    design.links[0].targetPort = 'set';
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })).toBeUndefined();
  });

  it('propagates in any insertion order and fails closed when supply or either valve is missing', () => {
    const { parts, links } = chain();
    const powered = new Set(['a', 'b']);
    expect(pneumaticNetwork(parts.toReversed(), links.toReversed())(powered).get('piston')).toBe(120);
    expect(pneumaticNetwork(parts, links.slice(1))(powered).get('piston')).toBe(0);
    expect(pneumaticNetwork(parts, links)(new Set(['b'])).get('piston')).toBe(0);
    expect(pneumaticNetwork(parts, links)(new Set(['a'])).get('piston')).toBe(0);
    const loop = [hose('a', 'b'), hose('b', 'a'), hose('b', 'piston')];
    expect(pneumaticRunIssue({ parts, links: loop }, 20)).toMatch(/air hoses/);
    expect(pneumaticNetwork(parts, loop)(powered).get('piston')).toBe(0);
  });

  it('rejects a compressor bypass even when the controlled mission payload reaches its receiver', () => {
    const { level, solution } = PNEUMATIC_MISSIONS[1];
    const design: Blueprint = { parts: [...level.parts, ...solution], links: [] };
    const find = (id: string) => design.parts.find((item) => item.id === id)!;
    for (const [from, to] of [
      ['challenge-compressor', 'solution-valve'],
      ['challenge-compressor', 'solution-cylinder'],
      ['challenge-switch', 'solution-valve'],
    ])
      design.links.push(makeConnection(find(from), find(to), design.links, -1, from + '-' + to)!);
    expect(pneumaticRunIssue(design, 2)).toBeUndefined();
    const live = bodies(design);
    const geometryOnly = {
      ...level,
      goals: level.goals.map((goal) => ({ ...goal, via: undefined, evidence: undefined })),
    };
    let reachedReceiver = false;
    let acceptedBypass = false;
    for (let tick = 0; tick < 240; tick++) {
      step(live, design.links);
      reachedReceiver ||= evaluateLevelGoals(geometryOnly, live);
      acceptedBypass ||= evaluateLevelGoals(level, live);
    }
    expect(reachedReceiver).toBe(true);
    expect(acceptedBypass).toBe(false);
  });
});
