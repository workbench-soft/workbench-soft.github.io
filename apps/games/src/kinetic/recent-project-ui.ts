import { h, render } from 'preact';
import { RecentProjects } from '../components/kinetic/RecentProjects.tsx';
import type { EditorState } from './state.ts';
import { roomLink } from './room-address.ts';
import { openRecentProjects } from './recent-project-storage.ts';
import type { RecentProject } from './recent-project-record.ts';
import { el } from './dom.ts';

export function mountRecentProjects(s: EditorState) {
  let projects: RecentProject[] = [];
  let failed = false;
  let last = '';
  let queue = Promise.resolve();

  function show() {
    render(
      h(RecentProjects, {
        current: s.room,
        projects,
        failed,
        onOpen: (room) => location.assign(roomLink(new URL(location.href), room)),
        onRefresh: () => run(),
        onForget: (room) => run(undefined, room),
      }),
      el('recent-projects-panel'),
    );
  }

  function run(entry?: RecentProject, forget?: string) {
    const task = queue.then(async () => {
      try {
        const db = await openRecentProjects();
        try {
          if (entry) await db.remember(entry);
          if (forget) await db.forget(forget);
          projects = await db.list();
          failed = false;
        } finally {
          db.close();
        }
      } catch {
        failed = true;
      }
      show();
      if (failed) throw new Error('Recent workshops unavailable');
    });
    queue = task.catch(() => {
      last = '';
    });
    return task;
  }

  show();
  void run().catch(() => undefined);
  return (reconnected: boolean) => {
    if (!s.connected || !s.revision) return;
    const { room, level, won } = s;
    const rev = s.revision.rev;
    const key = JSON.stringify([room, rev, level, won]);
    if (!reconnected && last === key) return;
    last = key;
    const entry: RecentProject = { schemaVersion: 1, room, level, won, rev, lastSeen: Date.now() };
    void run(entry).catch(() => undefined);
  };
}

const listeners = new WeakMap<EditorState, (reconnected: boolean) => void>();

export function updateRecentProjects(s: EditorState, reconnected: boolean) {
  let listener = listeners.get(s);
  if (!listener) {
    listener = mountRecentProjects(s);
    listeners.set(s, listener);
  }
  listener(reconnected);
}
