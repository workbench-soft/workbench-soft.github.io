import type { CampaignSeriesId } from '../shared/machine-campaign-series.ts';

type BaseMode = 'menu' | 'workshop';
type CampaignMode = `campaign:${CampaignSeriesId}`;
export type SoundtrackMode = BaseMode | CampaignMode;

export const soundtrackBase = 'https://skyaltar-art.workbench-soft.com/kinetic/soundtrack/v1/';
const trackName = /^[a-z0-9-]+-v[12]\.[a-f0-9]{12}\.m4a$/;
const campaignModes: readonly CampaignMode[] = [
  'campaign:gravity',
  'campaign:workshop',
  'campaign:logic',
  'campaign:master',
  'campaign:depth',
];

function sourcePlaylist(data: unknown, mode: BaseMode): string[] {
  if (!data || typeof data !== 'object' || !(mode in data)) return [];
  const names = (data as Record<BaseMode, unknown>)[mode];
  if (!Array.isArray(names)) return [];
  return [...new Set(names.filter((name): name is string => typeof name === 'string' && trackName.test(name)))];
}

function campaignPlaylist(data: unknown, mode: CampaignMode): string[] {
  const names = [...new Set([...sourcePlaylist(data, 'menu'), ...sourcePlaylist(data, 'workshop')])].toSorted();
  const compositions = new Map<string, string[]>();
  for (const name of names) {
    const key = name.replace(/-v[12]\.[a-f0-9]{12}\.m4a$/, '');
    const tracks = compositions.get(key) ?? [];
    tracks.push(name);
    compositions.set(key, tracks);
  }
  const slot = campaignModes.indexOf(mode);
  const groups = [...compositions.values()].filter((_, index) => index % campaignModes.length === slot);
  return [...groups.map((tracks) => tracks[0]!), ...groups.flatMap((tracks) => tracks.slice(1))];
}

export function playlist(data: unknown, mode: SoundtrackMode): string[] {
  return mode === 'menu' || mode === 'workshop' ? sourcePlaylist(data, mode) : campaignPlaylist(data, mode);
}

export async function loadPlaylist(mode: SoundtrackMode, signal: AbortSignal) {
  const result = await fetch(soundtrackBase + 'playlist.json', { signal });
  if (!result.ok) throw new Error('soundtrack-unavailable');
  return playlist(await result.json(), mode).map((name) => soundtrackBase + name);
}
