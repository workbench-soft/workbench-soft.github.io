import { useState } from 'preact/hooks';
import { missionTitle } from '../../kinetic/mission-level-text.ts';
import { privateRoom } from '../../kinetic/room-address.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { progressPanelCopy } from './progress-panel-copy.ts';

type Props = {
  current: string;
  projects: RecentProject[];
  failed: boolean;
  onOpen: (room: string) => void;
  onForget: (room: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function RecentProjects({ current, projects, failed, onOpen, onForget, onRefresh }: Props) {
  const t = progressPanelCopy();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function act(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch {
      setMessage(t.recentFailed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details lang={t.lang}>
      <summary>{t.recentTitle}</summary>
      <p>{t.recentIntro}</p>
      {failed && <p>{t.recentUnavailable}</p>}
      <button type="button" disabled={busy} onClick={() => void act(onRefresh)}>
        {t.refreshWorkshops}
      </button>
      <ul class="room-members">
        {projects.map((project) => (
          <li key={project.room}>
            <span>
              {missionTitle(project.level) ?? t.sandbox} · {privateRoom(project.room) ? t.private : t.public}
              {project.won ? ' · ' + t.completed : ''}
              <small> · {new Date(project.lastSeen).toLocaleString()}</small>
            </span>
            <button type="button" disabled={current === project.room} onClick={() => onOpen(project.room)}>
              {current === project.room ? t.currentWorkshop : t.resume}
            </button>
            <button
              type="button"
              disabled={busy}
              aria-label={fill(t.forgetNamed, { room: project.room })}
              onClick={() => void act(() => onForget(project.room))}
            >
              {t.forget}
            </button>
          </li>
        ))}
      </ul>
      {!projects.length && <p>{t.noRecent}</p>}
      <output>{message}</output>
    </details>
  );
}
