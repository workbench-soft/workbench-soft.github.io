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

/**
 * Where Continue on the landing goes: the saved local draft, the last other online workshop, or back to this one.
 * Connecting to an online workshop clears the saved draft, so a saved draft is always the newest work.
 */
export function landingContinue({ current, busy, projects, draft }: Input): LandingContinue {
  if (draft && current !== 'local-' + draft) return { kind: 'draft', id: draft };
  const other = projects.find((project) => project.room !== current && !localRoom(project.room));
  if (other) return { kind: 'room', room: other.room, title: curatedMission(other.level)?.title };
  return busy ? { kind: 'here' } : undefined;
}
