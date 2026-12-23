// Generated from src/paint/engine/recovery-drafts.ts. Do not edit directly.
const metadataKey = (id) => 'recent-meta:' + id;
export async function writeRecoveryProject(store, project) {
  await store.put(project);
  await store.put({ id: metadataKey(project.id), name: project.name });
}
export async function saveRecoveryProject(store, project, seen, newId) {
  const last = seen.get(project.id);
  const own = last === undefined || (await store.index('updated').getAllKeys(last)).includes(project.id);
  const saved = own ? project : { ...project, id: newId(), name: project.name + ' (2)' };
  await writeRecoveryProject(store, saved);
  return saved;
}
export async function deleteRecoveryProject(store, id) {
  await store.delete(id);
  await store.delete(metadataKey(id));
}
export async function readRecoveryDrafts(store, ownId) {
  const entries = [];
  let cursor = await store.index('updated').openKeyCursor(null, 'prev');
  while (cursor) {
    if (cursor.primaryKey !== ownId) {
      const metadata = await store.get(metadataKey(cursor.primaryKey));
      entries.push({
        id: cursor.primaryKey,
        updated: cursor.key,
        ...(metadata?.name ? { name: metadata.name } : {}),
      });
    }
    cursor = await cursor.continue();
  }
  return entries;
}
