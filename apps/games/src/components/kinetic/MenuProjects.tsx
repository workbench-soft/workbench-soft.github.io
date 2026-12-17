import type { MenuData, MenuDestination } from '../../kinetic/menu-data.ts';
import { missionTitle } from '../../kinetic/mission-level-text.ts';
import { menuCopy } from '../../kinetic/menu-copy.ts';

import { MenuMissionStatus, useMenuMissions } from './MenuMissionContent.tsx';

type Props = { data: MenuData; busy: boolean; onOpen: (destination: MenuDestination) => void };

export function MenuProjects({ data, busy, onOpen }: Props) {
  const t = menuCopy();
  const needsMissions = data.recent.some(({ level }) => level !== -1);
  const missions = useMenuMissions(needsMissions);
  const projects = [
    ...data.drafts.map((draft) => ({ kind: 'draft' as const, id: draft.id, name: draft.backup.name })),
    ...data.recent.map((room) => ({
      kind: 'room' as const,
      id: room.room,
      name:
        (missions === 'ready' ? missionTitle(room.level) : undefined) ?? (room.level === -1 ? t.workshop : room.room),
    })),
  ];
  if (!projects.length) return <p>{t.empty}</p>;
  return (
    <>
      {needsMissions && missions !== 'ready' && <MenuMissionStatus failed={missions === 'failed'} />}
      <ul class="menu-projects">
        {projects.map(({ kind, id, name }) => (
          <li key={kind + id}>
            <button type="button" disabled={busy} onClick={() => onOpen({ kind, id })}>
              {name}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
