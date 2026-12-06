import { describe, expect, it } from 'vitest';
import { forkRecord } from './machine-fork-design.ts';
import { levelBlueprint } from './machine-levels.ts';
import { seed } from './machine.ts';

const payload = (level = 0) => ({ schemaVersion: 1, catalogVersion: 1, level, design: levelBlueprint(level) });

describe('Kinetic blueprint fork validation', () => {
  it('creates an independent uncompleted room without imported authority', () => {
    const input = { ...payload(), rev: 99, won: true, token: 'secret' };
    expect(forkRecord(input)).toEqual({
      schemaVersion: 1,
      level: 0,
      design: input.design,
      rev: 0,
      won: false,
    });
  });

  it('rejects moved or injected locked parts and over-budget designs', () => {
    const moved = payload();
    moved.design.parts[0].x++;
    expect(forkRecord(moved)).toBeUndefined();
    const injected = payload();
    injected.design.parts.push({ id: 'challenge-fake', kind: 'ball', x: 0, y: 0, a: 0 });
    expect(forkRecord(injected)).toBeUndefined();
    const excess = payload();
    for (let i = 0; i < 9; i++) excess.design.parts.push({ id: 'ball-' + i, kind: 'ball', x: 0, y: 0, a: 0 });
    expect(forkRecord(excess)).toBeUndefined();
  });

  it('accepts valid sandbox springs but rejects incompatible or duplicate connections', () => {
    const design = seed();
    design.links.push({ id: 'spring-a', from: 'ball-1', to: 'ramp-1', length: 80 });
    const input = { schemaVersion: 1, catalogVersion: 1, level: -1, design };
    expect(forkRecord(input)?.design).toEqual(design);
    design.links.push({ ...design.links[0], id: 'spring-b' });
    expect(forkRecord(input)).toBeUndefined();
    design.links.pop();
    design.links[0].type = 'wire';
    expect(forkRecord(input)).toBeUndefined();
  });
});
