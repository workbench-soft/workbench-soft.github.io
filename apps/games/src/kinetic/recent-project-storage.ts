import { completed, result } from './outbox-idb.ts';
import { decodeRecent, orderedRecent, RECENT_LIMIT, type RecentProject } from './recent-project-record.ts';

const DATABASE = 'kinetic-recent-projects-v1';
const STORE = 'rooms';

export async function openRecentProjects(factory: IDBFactory = indexedDB) {
  const request = factory.open(DATABASE, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'room' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new RecentProjects(db);
}

function readableRooms(rows: unknown[], writing?: string) {
  const projects: RecentProject[] = [];
  for (const row of rows) {
    try {
      projects.push(decodeRecent(row));
    } catch {
      // An older client must not replace metadata it cannot read.
      if (writing && row && typeof row === 'object' && 'room' in row && row.room === writing) return;
    }
  }
  return projects;
}

export class RecentProjects {
  constructor(private readonly db: IDBDatabase) {}

  async list() {
    const store = this.db.transaction(STORE, 'readonly').objectStore(STORE);
    return orderedRecent(readableRooms(await result(store.getAll())) ?? []);
  }

  async remember(value: RecentProject) {
    const entry = decodeRecent(value);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const request = store.getAll();
    request.addEventListener('success', () => {
      try {
        const current = readableRooms(request.result, entry.room);
        if (!current) return;
        const previous = current.find((p) => p.room === entry.room);
        if (previous && previous.rev > entry.rev) return;
        const next = orderedRecent([
          ...current.filter((p) => p.room !== entry.room),
          { ...entry, lastSeen: Math.max(entry.lastSeen, previous?.lastSeen ?? 0) },
        ]);
        for (const p of next.slice(RECENT_LIMIT)) store.delete(p.room);
        if (next.slice(0, RECENT_LIMIT).some((p) => p.room === entry.room)) {
          store.put(next.find((p) => p.room === entry.room)!);
        }
      } catch {
        tx.abort();
      }
    });
    await done;
  }

  async forget(room: string) {
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    tx.objectStore(STORE).delete(room);
    await done;
  }

  close() {
    this.db.close();
  }
}
