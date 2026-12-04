import { describe, expect, it } from 'vitest';
import { localRunCompatibility } from './local-run-compatibility.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { getLevel, levelBlueprint, locked } from '../shared/machine-levels.ts';

const project = () =>
  decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Saved mission',
    savedAt: 1,
    level: 1,
    design: levelBlueprint(1),
  });

describe('stored project mission compatibility', () => {
  it('allows legacy unknown versions without inventing provenance', async () => {
    const backup = project();
    expect(await localRunCompatibility(backup)).toBeUndefined();
    expect(backup.mission).toBeUndefined();
  });
  it('allows a known current version', async () => {
    const backup = { ...project(), mission: await currentMissionProgressIdentity(1) };
    expect(await localRunCompatibility(backup)).toBeUndefined();
  });
  it('blocks known historical rules while leaving the saved design untouched', async () => {
    const identity = (await currentMissionProgressIdentity(1))!;
    const backup = { ...project(), mission: { ...identity, missionRevision: '0'.repeat(64) } };
    const original = structuredClone(backup);
    expect(await localRunCompatibility(backup)).toMatch(/different mission or physics version/);
    expect(backup).toEqual(original);
  });
  it('blocks a structurally valid imported mission with moved fixed parts', async () => {
    const backup = project();
    backup.design.parts.find((part) => locked(part.id))!.x += 10;
    expect(decodeBackup(backup)).toEqual(backup);
    expect(await localRunCompatibility(backup)).toMatch(/fixed parts, inventory or connection rules/);
  });
  it('blocks a structurally valid imported mission that exceeds its inventory', async () => {
    const backup = project();
    const count = (getLevel(backup.level)!.inventory.beam ?? 0) + 1;
    for (let i = 0; i < count; i++) backup.design.parts.push({ id: 'extra-' + i, kind: 'beam', x: 100, y: 100, a: 0 });
    expect(decodeBackup(backup)).toEqual(backup);
    expect(await localRunCompatibility(backup)).toMatch(/fixed parts, inventory or connection rules/);
  });
});
