import { CAMPAIGN_SERIES, campaignSeriesFor, type CampaignSeriesId } from '../shared/machine-campaign-series.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { localRoom } from './local-route.ts';
import { validRoom } from './room-resume.ts';
import { browserStorage } from './library-preferences.ts';

export type CampaignSession = { room: string; level: number };
type Store = Pick<Storage, 'getItem' | 'setItem'>;
function key(series: CampaignSeriesId, local: boolean) {
  return 'kinetic-campaign-v1-' + series + (local ? '-local' : '-room');
}

function validSession(value: unknown, series: CampaignSeriesId, local: boolean): value is CampaignSession {
  const entry = value as CampaignSession | null;
  return (
    !!entry &&
    typeof entry.room === 'string' &&
    (local ? localRoom(entry.room) && isCommandId(entry.room.slice(6)) : validRoom(entry.room)) &&
    campaignSeriesFor(entry.level)?.id === series
  );
}

export function readCampaignSession(store: Store, series: CampaignSeriesId, local: boolean) {
  try {
    const entry: unknown = JSON.parse(store.getItem(key(series, local)) ?? 'null');
    return validSession(entry, series, local) ? entry : undefined;
  } catch {
    return undefined;
  }
}

export function rememberCampaignSession(store: Store, room: string, level: number) {
  const series = campaignSeriesFor(level)?.id;
  if (!series) return;
  const entry = { room, level };
  const local = localRoom(room);
  if (!validSession(entry, series, local)) throw Error('campaign-workshop-invalid');
  store.setItem(key(series, local), JSON.stringify(entry));
}

export function startedCampaigns(room: string, level: number) {
  const store = browserStorage();
  const current = campaignSeriesFor(level)?.id;
  const started = CAMPAIGN_SERIES.filter(
    ({ id }) => id === current || (store && readCampaignSession(store, id, localRoom(room))),
  );
  return new Set(started.map(({ id }) => id));
}

/** A room can have been used in several campaigns. Never remove a local draft or completion. */
export function forgetCampaignRoom(room: string) {
  for (const { id } of CAMPAIGN_SERIES) {
    try {
      const route = key(id, false);
      const saved: unknown = JSON.parse(localStorage.getItem(route) ?? 'null');
      if (saved && typeof saved === 'object' && 'room' in saved && saved.room === room) localStorage.removeItem(route);
    } catch {
      // A damaged entry must not hide the other campaign routes.
    }
  }
}
