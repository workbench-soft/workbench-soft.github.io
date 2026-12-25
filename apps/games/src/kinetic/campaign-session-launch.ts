import { campaignSeriesFor } from '../shared/machine-campaign-series.ts';
import { campaignId } from '../shared/machine-curated-campaign.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { EditorState } from './state.ts';
import { browserStorage } from './library-preferences.ts';
import { chooseLevel } from './actions.ts';
import { simulationAction } from './transport-ui.ts';
import { tutorialCanLeave } from './tutorial-observation.ts';
import { localRoom, openDraft, openOnlineRoom } from './local-route.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { openRecentProjects } from './recent-project-storage.ts';
import { readCampaignSession, rememberCampaignSession, type CampaignSession } from './campaign-session.ts';
import { missionTitle } from './mission-level-text.ts';

function startingBlueprint(level: number): BlueprintBackup {
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name: (missionTitle(level) ?? 'Campaign').slice(0, 80),
    savedAt: Date.now(),
    level,
    design: levelBlueprint(level),
  };
}

async function localDestination(saved: CampaignSession | undefined, level: number) {
  const { openLocalDrafts } = await import('./local-draft-storage.ts');
  const db = await openLocalDrafts();
  try {
    const previous = saved && (await db.read(saved.room.slice(6)));
    return previous && campaignId(previous.backup.level) === campaignId(level)
      ? previous.id
      : (await db.create(startingBlueprint(level))).id;
  } finally {
    db.close();
  }
}

async function onlineDestination(saved: CampaignSession | undefined, level: number) {
  if (saved) {
    const db = await openRecentProjects();
    try {
      const latest = (await db.list()).find((entry) => entry.room === saved.room);
      if (campaignId(latest?.level ?? saved.level) === campaignId(level)) return saved.room;
    } finally {
      db.close();
    }
  }
  return forkPrivateRoom(startingBlueprint(level));
}

/** Changing routes opens a separate saved workshop, never resets the other campaign's design. */
export async function playCampaignMission(s: EditorState, level: number, current: () => boolean) {
  const target = campaignSeriesFor(level);
  if (!target || !current() || !s.connected || s.member?.role === 'viewer') return false;
  const store = browserStorage();
  if (!store) throw Error('campaign-storage-unavailable');
  const active = campaignSeriesFor(s.level);
  if (active?.id === target.id) {
    rememberCampaignSession(store, s.room, s.level);
    if (campaignId(s.level) !== campaignId(level)) return chooseLevel(s, level);
    if (s.won) simulationAction(s, 'play');
    return true;
  }
  if (!tutorialCanLeave(s)) throw Error('campaign-workshop-saving');
  const original = s.level;
  if (active) rememberCampaignSession(store, s.room, original);
  const local = localRoom(s.room);
  const saved = readCampaignSession(store, target.id, local);
  const destination = local ? await localDestination(saved, level) : await onlineDestination(saved, level);
  if (!current()) return false;
  if (s.level !== original || !tutorialCanLeave(s)) throw Error('campaign-workshop-changed');
  rememberCampaignSession(store, local ? 'local-' + destination : destination, level);
  if (local) openDraft(destination);
  else openOnlineRoom(destination);
  return true;
}
