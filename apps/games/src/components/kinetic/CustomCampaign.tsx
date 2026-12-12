import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { getLevel } from '../../shared/machine-levels.ts';
import type { Blueprint } from '../../shared/machine.ts';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { CustomPublicationEntry } from './CustomPublicationEntry.tsx';
import { CustomMissionDraftEntry } from './CustomMissionDraftEntry.tsx';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import { CommunityModerationPanel } from './CommunityModerationPanel.tsx';
import { customWorkshopsCopy } from '../../kinetic/custom-workshops-copy.ts';
import { profilesVisible } from '../../kinetic/profiles-visible.ts';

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
  const t = customWorkshopsCopy();
  return (
    <>
      <h3>{t.heading}</h3>
      <p>{t.intro}</p>
      <div class="campaign-actions">
        <button type="button" disabled={!connected} onClick={() => onChoose(-1)}>
          {t.openFree}
        </button>
        <button type="button" onClick={onBackups}>
          {t.openSaved}
        </button>
      </div>
      <CustomMissionDraftEntry snapshot={onSnapshot} />
      <CustomPlayerEntry />
      {profilesVisible() && <CommunityMissionBrowser key={profileId ?? 'guest'} profileId={profileId} />}
      {profileId && <CustomPublicationEntry key={profileId} profileId={profileId} />}
      {profileId && <CommunityModerationPanel key={'review-' + profileId} profileId={profileId} />}
      <ul class="campaign-workshops">
        {projects.map((project) => (
          <li key={project.room}>
            <span>
              {getLevel(project.level)?.title ?? t.free} · {new Date(project.lastSeen).toLocaleDateString(t.lang)}
            </span>
            <button type="button" disabled={room === project.room} onClick={() => onOpen(project.room)}>
              {room === project.room ? t.current : t.resume}
            </button>
          </li>
        ))}
      </ul>
      {!projects.length && <p>{t.empty}</p>}
    </>
  );
}
