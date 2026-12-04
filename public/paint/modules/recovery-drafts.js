// Generated from src/paint/engine/recovery-drafts.ts. Do not edit directly.
const metadataKey = (id) => 'recent-meta:' + id;

export async function writeRecoveryProject(store, project) {
  await Promise.all([store.put(project), store.put({ id: metadataKey(project.id), name: project.name })]);
}

export async function deleteRecoveryProject(store, id) {
  await Promise.all([store.delete(id), store.delete(metadataKey(id))]);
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
