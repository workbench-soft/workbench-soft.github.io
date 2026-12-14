export type SoundtrackMode = 'menu' | 'workshop';

const base = 'https://skyaltar-art.workbench-soft.com/kinetic/soundtrack/v1/';
const trackName = /^[a-z0-9-]+-v[12]\.[a-f0-9]{12}\.m4a$/;

export function playlist(data: unknown, mode: SoundtrackMode): string[] {
  if (!data || typeof data !== 'object' || !(mode in data)) return [];
  const names = (data as Record<SoundtrackMode, unknown>)[mode];
  if (!Array.isArray(names)) return [];
  return [...new Set(names.filter((name): name is string => typeof name === 'string' && trackName.test(name)))];
}

export async function loadPlaylist(mode: SoundtrackMode, signal: AbortSignal) {
  const result = await fetch(base + 'playlist.json', { signal });
  if (!result.ok) throw new Error('Soundtrack unavailable');
  return playlist(await result.json(), mode).map((name) => base + name);
}
