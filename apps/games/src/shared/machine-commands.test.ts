import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { levelBlueprint } from './machine-levels.ts';
import type { Part } from './machine.ts';

const part: Part = { id: 'builder-ball', kind: 'ball', x: 100, y: 100, a: 0 };

describe('Machine edits', () => {
  it('protects mission fixtures and rejects resurrection of a deleted part', () => {
    const design = levelBlueprint(0);
    expect(applyEdit(design, 0, { t: 'delete', id: design.parts[0].id })).toBe(false);
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(true);
    expect(applyEdit(design, 0, { t: 'delete', id: part.id })).toBe(true);
    expect(applyEdit(design, 0, { t: 'edit', part })).toBe(false);
  });

  it('prevents duplicate springs, and cleans up links when deleting a part', () => {
    const design = levelBlueprint(0);
    const other = design.parts[0].id;
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(true);
    expect(applyEdit(design, 0, { t: 'link', from: part.id, to: other }, () => 'spring')).toBe(true);
    expect(applyEdit(design, 0, { t: 'link', from: other, to: part.id }, () => 'duplicate')).toBe(false);
    expect(applyEdit(design, 0, { t: 'delete', id: part.id })).toBe(true);
    expect(design.links).toEqual([]);
  });

  it('enforces the mission budget and preserves part types on edits', () => {
    const design = levelBlueprint(0);
    for (let i = 0; i < 8; i++)
      expect(applyEdit(design, 0, { t: 'put', part: { ...part, id: 'part-' + i } })).toBe(true);
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(false);
    expect(applyEdit(design, 0, { t: 'edit', part: { ...part, id: 'part-0', kind: 'beam' } })).toBe(false);
  });

  it('rejects part deletion addressed to a link without a matching part', () => {
    const design = levelBlueprint(0);
    const other = design.parts[0].id;
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(true);
    expect(applyEdit(design, 0, { t: 'link', from: part.id, to: other }, () => 'spring')).toBe(true);
    const before = structuredClone(design);
    expect(applyEdit(design, 0, { t: 'delete', id: 'spring' })).toBe(false);
    expect(design).toEqual(before);
    expect(applyEdit(design, 0, { t: 'unlink', id: 'spring' })).toBe(true);
    expect(design.links).toEqual([]);
  });

  it('preserves unrelated links with the same id as a deleted part', () => {
    const design = levelBlueprint(0);
    const other = { ...part, id: 'other-ball' };
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(true);
    expect(applyEdit(design, 0, { t: 'put', part: other })).toBe(true);
    expect(applyEdit(design, 0, { t: 'link', from: other.id, to: design.parts[0].id }, () => part.id)).toBe(true);
    const before = structuredClone(design.links);
    expect(applyEdit(design, 0, { t: 'delete', id: part.id })).toBe(true);
    expect(design.links).toEqual(before);
    expect(design.parts.some((p) => p.id === part.id)).toBe(false);
  });
  it('rejects stale edits to the same part without blocking unrelated edits', () => {
    const design = levelBlueprint(0);
    const other = { ...part, id: 'other-ball' };
    expect(applyEdit(design, 0, { t: 'put', part })).toBe(true);
    expect(applyEdit(design, 0, { t: 'put', part: other })).toBe(true);
    const moved = { ...part, x: 200 };
    expect(applyEdit(design, 0, { t: 'edit', base: part, part: moved })).toBe(true);
    expect(applyEdit(design, 0, { t: 'edit', base: part, part: { ...part, y: 250 } })).toBe(false);
    expect(applyEdit(design, 0, { t: 'edit', base: other, part: { ...other, y: 250 } })).toBe(true);
    expect(design.parts.find((p) => p.id === part.id)).toEqual(moved);
    expect(applyEdit(design, 0, { t: 'edit', base: moved, part: { ...moved, a: 1 } })).toBe(true);
  });
});
