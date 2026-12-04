import { AUTHORED, authoredId } from '../shared/machine-authored.ts';
import { CURATED_CIRCUIT_MISSIONS } from '../shared/machine-curated-circuits.ts';
import { CURATED_PHYSICAL_MISSIONS } from '../shared/machine-curated-physical.ts';
import { applyEdit } from '../shared/machine-commands.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { newDraft, type LocalDraft } from './local-draft-record.ts';
import { completed, result } from './outbox-idb.ts';
import { DRAFT_DATABASE, DRAFT_STORE } from './local-draft-database.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';

export const projectBackup: BlueprintBackup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Saved workshop',
  savedAt: 100,
  level: -1,
  design: { parts: [{ id: 'ball-a', kind: 'ball', x: 240, y: 100, a: 0 }], links: [] },
};

export function recoveryFixtures(): LocalDraft[] {
  return [...CURATED_CIRCUIT_MISSIONS.slice(0, 10), ...CURATED_PHYSICAL_MISSIONS.slice(0, 10)].map((puzzle, index) => {
    const level = authoredId(AUTHORED.findIndex(({ level: current }) => current === puzzle.level));
    const design = levelBlueprint(level);
    for (const part of puzzle.solution) {
      if (!applyEdit(design, level, { t: 'put', part })) throw Error('Invalid recovery fixture part');
    }
    for (const [from, to, targetPort] of puzzle.solutionWires ?? []) {
      if (!applyEdit(design, level, { t: 'link', from, to, targetPort }, () => 'link-' + design.links.length)) {
        throw Error('Invalid recovery fixture link');
      }
    }
    return {
      ...newDraft(
        { ...projectBackup, name: puzzle.level.title, level, design },
        `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`,
      ),
      revision: index + 1,
    };
  });
}

export async function seedLegacyDrafts(factory: IDBFactory, drafts: unknown[]) {
  const request = factory.open(DRAFT_DATABASE, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(DRAFT_STORE, { keyPath: 'id' }));
  const db = await result(request);
  const tx = db.transaction(DRAFT_STORE, 'readwrite');
  const done = completed(tx);
  for (const draft of drafts) tx.objectStore(DRAFT_STORE).put(draft);
  await done;
  db.close();
}

export async function writeRawDraft(factory: IDBFactory, value: unknown) {
  const db = await result(factory.open(DRAFT_DATABASE));
  const tx = db.transaction(DRAFT_STORE, 'readwrite');
  const done = completed(tx);
  tx.objectStore(DRAFT_STORE).put(value);
  await done;
  db.close();
}
