import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { getLevel } from '../../shared/machine-levels.ts';
import type { Blueprint } from '../../shared/machine.ts';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { CustomPublicationEntry } from './CustomPublicationEntry.tsx';
import { CustomMissionDraftEntry } from './CustomMissionDraftEntry.tsx';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import { CommunityModerationPanel } from './CommunityModerationPanel.tsx';

type Props = {
  room: string;
  profileId?: string;
  projects: RecentProject[];
  connected: boolean;
  onChoose: (id: number) => void;
  onOpen: (room: string) => void;
  onBackups: () => void;
  onSnapshot?: () => Blueprint | undefined;
};
export function CustomCampaign({
  room,
  profileId,
  projects,
  connected,
  onChoose,
  onOpen,
  onBackups,
  onSnapshot,
}: Props) {
  return (
    <>
      <h3>Your workshops</h3>
      <p>Resume a saved construction, recover a local blueprint, or build freely in the shared workshop.</p>
      <div class="campaign-actions">
        <button type="button" disabled={!connected} onClick={() => onChoose(-1)}>
          Open free workshop
        </button>
        <button type="button" onClick={onBackups}>
          Open saved blueprints
        </button>
      </div>
      <CustomMissionDraftEntry snapshot={onSnapshot} />
      <CustomPlayerEntry />
      <CommunityMissionBrowser key={profileId ?? 'guest'} profileId={profileId} />
      {profileId && <CustomPublicationEntry key={profileId} profileId={profileId} />}
      {profileId && <CommunityModerationPanel key={'review-' + profileId} profileId={profileId} />}
      <ul class="campaign-workshops">
        {projects.map((project) => (
          <li key={project.room}>
            <span>
              {getLevel(project.level)?.title ?? 'Free workshop'} · {new Date(project.lastSeen).toLocaleDateString()}
            </span>
            <button type="button" disabled={room === project.room} onClick={() => onOpen(project.room)}>
              {room === project.room ? 'Current workshop' : 'Resume workshop'}
            </button>
          </li>
        ))}
      </ul>
      {!projects.length && <p>Your saved workshop links appear here after connecting.</p>}
    </>
  );
}
