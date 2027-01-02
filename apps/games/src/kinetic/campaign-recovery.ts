import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { readCampaignSession } from './campaign-session.ts';
import { browserStorage } from './library-preferences.ts';
import { privateRoom } from './room-address.ts';
import { loadMissionData } from './mission-data.ts';
import { recoveryCopy } from './campaign-recovery-copy.ts';
import { launchMenuMission } from './menu-launch.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { menuCopy } from './menu-copy.ts';
import { updateFeedback } from './feedback-ui.ts';

export async function offerLocalCampaign(room: string, url: URL) {
  if (!privateRoom(room) || url.hash || url.searchParams.get('room') !== room) return;
  const store = browserStorage();
  if (!store) return;
  await loadMissionData();
  const matches = CAMPAIGN_SERIES.map(({ id }) => readCampaignSession(store, id, false)).filter(
    (saved) => saved?.room === room,
  );
  const saved = matches[0];
  if (!saved || matches.length !== 1 || !window.confirm(recoveryCopy().ask)) return;
  try {
    const db = await openLocalDrafts();
    const drafts = await db.list().finally(() => db.close());
    const editor = new URL(url.pathname, url.origin);
    const lang = url.searchParams.get('lang');
    if (lang) editor.searchParams.set('lang', lang);
    const next = await launchMenuMission(editor, saved.level, { drafts, recent: [], started: new Set() }, true);
    location.assign(next);
  } catch {
    updateFeedback('notice', menuCopy().failed);
  }
}
