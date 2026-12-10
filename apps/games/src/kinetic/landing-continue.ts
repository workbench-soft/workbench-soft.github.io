import { curatedMission } from '../shared/machine-curated-campaign.ts';
import type { RecentProject } from './recent-project-record.ts';
import { localRoom } from './local-route.ts';

export type LandingContinue =
  | { kind: 'here' }
  | { kind: 'room'; room: string; title?: string }
  | { kind: 'draft'; id: string }
  | undefined;

type Input = {
  current: string;
  /** The current workbench holds parts or a mission, so there is work to return to. */
  busy: boolean;
  projects: readonly RecentProject[];
  draft?: string;
};

/** Where Continue on the landing goes: the last other workshop, a local draft, or back to this one. */
export function landingContinue({ current, busy, projects, draft }: Input): LandingContinue {
  const other = projects.filter((project) => project.room !== current && !localRoom(project.room))[0];
  if (other) return { kind: 'room', room: other.room, title: curatedMission(other.level)?.title };
  if (draft && current !== 'local-' + draft) return { kind: 'draft', id: draft };
  return busy ? { kind: 'here' } : undefined;
}
