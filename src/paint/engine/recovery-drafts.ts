type Project = { id: string; name: string };
type Metadata = { id: string; name?: string };
type Cursor = { primaryKey: string; key: number; continue(): Promise<Cursor | null> };
type ReadStore = {
  get(key: string): Promise<Metadata | undefined>;
  index(name: 'updated'): { openKeyCursor(query: null, direction: 'prev'): Promise<Cursor | null> };
};
type WriteStore<P extends Project> = {
  put(value: P | Metadata): Promise<unknown>;
  delete(key: string): Promise<unknown>;
};

const metadataKey = (id: string) => 'recent-meta:' + id;

export async function writeRecoveryProject<P extends Project>(store: WriteStore<P>, project: P) {
  await Promise.all([store.put(project), store.put({ id: metadataKey(project.id), name: project.name })]);
}

export async function deleteRecoveryProject(store: Pick<WriteStore<Project>, 'delete'>, id: string) {
  await Promise.all([store.delete(id), store.delete(metadataKey(id))]);
}

// The key-only cursor avoids cloning compressed PNG history for the recent-project list.
export async function readRecoveryDrafts(store: ReadStore, ownId: string) {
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
