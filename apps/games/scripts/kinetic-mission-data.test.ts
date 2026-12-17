import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { deferList, kineticMissionData, redirectImport } from './kinetic-mission-data.ts';

const source = "import data from './list.json' with { type: 'json' };\nexport const LIST = data;\n";

describe('kinetic mission data plugin', () => {
  it('ships an empty list that knows its length', () => {
    const dir = mkdtempSync(join(tmpdir(), 'kinetic-missions-'));
    writeFileSync(join(dir, 'list.json'), '[1,2,3]');
    const code = deferList(source, dir);
    expect(code).not.toContain('list.json');
    expect(code).toContain('Object.assign([], { expected: 3 })');
  });

  it('fails the build when the import changes shape', () => {
    expect(() => deferList('export const LIST = [];', tmpdir())).toThrow(/no JSON import/);
  });

  it('leaves the Worker and other files alone', () => {
    const plugin = kineticMissionData();
    const id = '/repo/apps/games/src/shared/machine-authored-public.ts';
    expect(plugin.transform.call({ environment: { name: 'ssr' } }, source, id)).toBeUndefined();
    expect(plugin.transform.call({ environment: { name: 'client' } }, source, '/x/other.ts')).toBeUndefined();
  });

  it('points mission-only code at its holder', () => {
    const code = "import { generateV2 } from './machine-v2-generator.ts';\n";
    expect(redirectImport(code, './machine-v2-generator.ts', './x.ts')).toContain("from './x.ts'");
    expect(() => redirectImport('export {};', './machine-v2-generator.ts', './x.ts')).toThrow(/no import/);
  });
});
