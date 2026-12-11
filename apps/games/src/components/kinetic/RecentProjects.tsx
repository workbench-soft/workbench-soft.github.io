import { useState } from 'preact/hooks';
import { missionTitle } from '../../kinetic/mission-level-text.ts';
import { privateRoom } from '../../kinetic/room-address.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';

type Props = {
  current: string;
  projects: RecentProject[];
  failed: boolean;
  onOpen: (room: string) => void;
  onForget: (room: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function RecentProjects({ current, projects, failed, onOpen, onForget, onRefresh }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function act(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch {
      setMessage('Could not update recent workshops. Try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>Recent workshops</summary>
      <p>Saved links on this device. Opening always reconnects to the server.</p>
      {failed && <p>Recent workshops unavailable.</p>}
      <button type="button" disabled={busy} onClick={() => void act(onRefresh)}>
        Refresh workshops
      </button>
      <ul class="room-members">
        {projects.map((project) => (
          <li key={project.room}>
            <span>
              {missionTitle(project.level) ?? 'Sandbox'} · {privateRoom(project.room) ? 'Private' : 'Public'}
              {project.won ? ' · Completed' : ''}
              <small> · {new Date(project.lastSeen).toLocaleString()}</small>
            </span>
            <button type="button" disabled={current === project.room} onClick={() => onOpen(project.room)}>
              {current === project.room ? 'Current workshop' : 'Resume workshop'}
            </button>
            <button
              type="button"
              disabled={busy}
              aria-label={'Forget workshop ' + project.room}
              onClick={() => void act(() => onForget(project.room))}
            >
              Forget
            </button>
          </li>
        ))}
      </ul>
      {!projects.length && <p>No recent workshops yet.</p>}
      <output>{message}</output>
    </details>
  );
}
