// Android App Links: a tap on https://games.workbench-soft.com/games/r/CODE opens the app on that room.
import { kineticPage } from './kinetic-link.ts';
import { BASE } from '../shared/paths.ts';
import { CODE_RE } from '../shared/protocol.ts';
import { codeFromLocation, isNative } from './platform.ts';

/** Set on the first page of an app start. The web view drops its session storage when the app closes. */
const FOLLOWED = 'launch-link-followed';

/** The room code of a shared room link, or null for any other address. */
export function roomFromLink(url: string): string | null {
  const code = url.match(/^https:\/\/games\.workbench-soft\.com\/games\/r\/([A-Za-z0-9]{6})\/?(?:[?#].*)?$/)?.[1];
  return code && CODE_RE.test(code.toUpperCase()) ? code.toUpperCase() : null;
}

/** The address of the room of a link, or null when that room is open already or the link is another one. */
const roomPage = (url: string) => {
  const kinetic = kineticPage(url);
  if (kinetic) return kinetic;
  const code = roomFromLink(url);
  return code && code !== codeFromLocation() ? `${BASE}/room/?code=${code}` : null;
};

/**
 * Opens the room of the link that started the app once, and of each link that reaches it while it runs.
 * Each page runs this, and the app reports the same launch link to all of them until it closes.
 */
export async function followRoomLinks(): Promise<void> {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  if (!sessionStorage.getItem(FOLLOWED)) {
    const launch = await App.getLaunchUrl();
    sessionStorage.setItem(FOLLOWED, '1');
    const page = launch && roomPage(launch.url);
    // The home page that only passed the link on leaves the history, so Back has no hidden step.
    if (page) location.replace(page);
  }
  await App.addListener('appUrlOpen', ({ url }) => {
    const page = roomPage(url);
    if (page) location.assign(page);
  });
}
