import type { MenuData, MenuDestination } from '../../kinetic/menu-data.ts';
import { missionTitle } from '../../kinetic/mission-level-text.ts';
import { menuCopy } from '../../kinetic/menu-copy.ts';

type Props = { data: MenuData; busy: boolean; onOpen: (destination: MenuDestination) => void };

export function MenuProjects({ data, busy, onOpen }: Props) {
  const t = menuCopy();
  const projects = [
    ...data.drafts.map((draft) => ({ kind: 'draft' as const, id: draft.id, name: draft.backup.name })),
    ...data.recent.map((room) => ({
      kind: 'room' as const,
      id: room.room,
      name: missionTitle(room.level) ?? t.workshop,
    })),
  ];
  if (!projects.length) return <p>{t.empty}</p>;
  return (
    <ul class="menu-projects">
      {projects.map(({ kind, id, name }) => (
        <li key={kind + id}>
          <button type="button" disabled={busy} onClick={() => onOpen({ kind, id })}>
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}
