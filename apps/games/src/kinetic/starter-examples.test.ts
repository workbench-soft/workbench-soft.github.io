import { describe, expect, it } from 'vitest';
import { forkRecord } from '../shared/machine-fork-design.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { starterBlueprint, starterExamples } from './starter-examples.ts';
import { starterCopy } from './starter-copy.ts';

describe('starter example workshops', () => {
  it.each(starterExamples)('%s can be forked as a real editable blueprint', (id) => {
    const backup = starterBlueprint(id, 1000);
    expect(decodeBackup(backup)).toEqual(backup);
    expect(forkRecord(backup)?.design).toEqual(backup.design);
    expect(mechanicalRunIssue(backup.design, backup.level)).toBeUndefined();
    expect(backup.level).toBe(-1);
    expect(backup.design.parts.length).toBeGreaterThan(2);
    const partIds = new Set(backup.design.parts.map((part) => part.id));
    expect(partIds.size).toBe(backup.design.parts.length);
    expect(backup.design.links.every((link) => partIds.has(link.from) && partIds.has(link.to))).toBe(true);
  });
  it('does not share editable part state between openings', () => {
    const first = starterBlueprint('gravity');
    first.design.parts[0]!.x = 900;
    expect(starterBlueprint('gravity').design.parts[0]!.x).toBe(240);
  });
  it('has labels for every shipped UI language', () => {
    for (const language of ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb']) {
      const copy = starterCopy(language);
      expect(Object.values(copy).every((value) => value.length > 0)).toBe(true);
      expect(copy.learn).not.toBe(copy.gravity);
    }
  });
});
