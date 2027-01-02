import type { Space } from '../shared/machine-space.ts';
import { dimensionOf } from './mission-dimension.ts';
import { campaignSeriesFor } from '../shared/machine-campaign-series.ts';
import { campaignId } from '../shared/machine-curated-campaign.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { browserStorage } from './library-preferences.ts';
import { readCampaignSession, rememberCampaignSession } from './campaign-session.ts';
import { draftLink, lastDraft } from './local-route.ts';
import { roomLink } from './room-address.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { missionTitle } from './mission-level-text.ts';
import { menuCopy } from './menu-copy.ts';
import type { MenuData, MenuDestination } from './menu-data.ts';
import { blankWorkshopBackup, starterBlueprint, type StarterExample } from './starter-examples.ts';
import { tutorialSandbox } from './tutorial-sandbox.ts';
import { newTutorial } from './tutorial-model.ts';
import { saveTutorialProgress } from './tutorial-browser-storage.ts';
import { kineticLang } from './i18n/lang.ts';
import { isNative } from '../game/platform.ts';

export const menuUsesLocal = () => isNative() || navigator.onLine === false;

export function menuEditorUrl(editor: URL, destination: MenuDestination, hash = '') {
  const url = destination.kind === 'room' ? roomLink(editor, destination.id) : draftLink(editor, destination.id);
  url.searchParams.set('layout', 'focus');
  url.hash = hash;
  return url;
}

async function createWorkshop(backup: BlueprintBackup, local = menuUsesLocal()): Promise<MenuDestination> {
  if (!local) return { kind: 'room', id: await forkPrivateRoom(backup) };
  const db = await openLocalDrafts();
  try {
    return { kind: 'draft', id: (await db.create(backup)).id };
  } finally {
    db.close();
  }
}

export async function launchMenuMission(editor: URL, level: number, data: MenuData, localOnly = menuUsesLocal()) {
  const series = campaignSeriesFor(level);
  const store = browserStorage();
  if (series && !store) throw Error('campaign-storage-unavailable');
  if (series && store) {
    // A workshop of the replaced mission opens again with its design.
    const same = (saved?: number) => saved !== undefined && campaignId(saved) === campaignId(level);
    const local = readCampaignSession(store, series.id, true);
    const online = readCampaignSession(store, series.id, false);
    const draft = local && data.drafts.find((entry) => entry.id === local.room.slice(6));
    const project = online && data.recent.find((entry) => entry.room === online.room);
    const preferDraft = localOnly || !online || draft?.id === lastDraft();
    if (draft && same(draft.backup.level) && preferDraft) return menuEditorUrl(editor, { kind: 'draft', id: draft.id });
    if (online && !localOnly && same(project?.level ?? online.level))
      return menuEditorUrl(editor, { kind: 'room', id: online.room });
    if (draft && same(draft.backup.level)) return menuEditorUrl(editor, { kind: 'draft', id: draft.id });
  }
  const destination = await createWorkshop(
    {
      schemaVersion: 1,
      catalogVersion: 1,
      name: (missionTitle(level) ?? menuCopy().workshop).slice(0, 80),
      savedAt: Date.now(),
      level,
      design: levelBlueprint(level),
    },
    localOnly,
  );
  if (series && store)
    rememberCampaignSession(store, destination.kind === 'draft' ? 'local-' + destination.id : destination.id, level);
  return menuEditorUrl(editor, destination);
}

export async function launchMenuWorkshop(editor: URL, example?: StarterExample, space: Space = 'planar') {
  const backup = example
    ? starterBlueprint(example)
    : blankWorkshopBackup(menuCopy().workshop + ' ' + dimensionOf({ space }), space);
  const destination = await createWorkshop(backup);
  return menuEditorUrl(editor, destination, example && destination.kind === 'room' ? 'sample-' + example : '');
}

export async function launchMenuLesson(editor: URL, data: MenuData) {
  if (menuUsesLocal()) throw Error('guided-lesson-requires-room');
  const room = await forkPrivateRoom(tutorialSandbox());
  const returnTo = data.next;
  const saved = saveTutorialProgress(newTutorial(room, kineticLang(), returnTo));
  if (!saved.available) throw Error('tutorial-storage-unavailable');
  return menuEditorUrl(editor, { kind: 'room', id: room }, 'learn');
}
