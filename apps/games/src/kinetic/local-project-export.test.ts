import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { portableLocalProject } from './local-project-export.ts';
import { newDraft, editDraft } from './local-draft-record.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { projectBackup } from './local-draft-test-fixtures.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';

describe('portable local project exports', () => {
  it('identifies the source project but gives an imported project an independent identity', () => {
    const source = newDraft(projectBackup);
    const backup = portableLocalProject(source);
    expect(backup.projectId).toBe(source.id);
    const imported = newDraft(backup);
    expect(imported.id).not.toBe(source.id);
    expect(portableLocalProject(imported).projectId).toBe(imported.id);
    expect(backup.projectId).toBe(source.id);
  });

  it('preserves saved historical provenance and keeps legacy versions unknown', async () => {
    const mission = { ...(await currentMissionProgressIdentity(0))!, missionRevision: '0'.repeat(64) };
    const historical = newDraft({ ...projectBackup, level: 0, design: levelBlueprint(0), mission });
    expect(portableLocalProject(historical).mission).toEqual(mission);
    const legacy = newDraft({ ...projectBackup, level: 0, design: levelBlueprint(0) });
    expect(portableLocalProject(legacy)).not.toHaveProperty('mission');
    expect(editDraft(historical, { t: 'level', level: -1 }, 2)?.backup).not.toHaveProperty('mission');
  });

  it('records current identity with a freshly selected mission and retains it during later edits', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const draft = await db.create(projectBackup);
      const selected = await db.edit(draft.id, 0, { t: 'level', level: 0 });
      expect(selected.kind).toBe('saved');
      if (selected.kind !== 'saved') throw Error('Mission was not saved');
      const mission = (await currentMissionProgressIdentity(0))!;
      expect(selected.draft.backup.mission).toEqual(mission);
      expect(selected.draft.backup.design).toEqual(levelBlueprint(0));
      await db.rename(draft.id, 1, 'Renamed mission');
      const renamed = (await db.read(draft.id))!;
      expect(portableLocalProject(renamed).mission).toEqual(mission);
      await db.edit(draft.id, 2, { t: 'level', level: -1 });
      expect((await db.read(draft.id))?.backup).not.toHaveProperty('mission');
    } finally {
      db.close();
    }
  });

  it('does not invent mission metadata when an older project is renamed', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const legacy = await db.create({ ...projectBackup, level: 0, design: levelBlueprint(0) });
      await db.rename(legacy.id, 0, 'Legacy retained');
      expect(portableLocalProject((await db.read(legacy.id))!)).not.toHaveProperty('mission');
    } finally {
      db.close();
    }
  });
});
