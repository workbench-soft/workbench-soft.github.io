import { clearWorkshop, resumeWorkshop } from '../kinetic/phone-resume.ts';
import { validRoom } from '../kinetic/room-resume.ts';
// Android App Links: a tap on https://games.workbench-soft.com/games/r/CODE opens the app on that room.
import { kineticPage } from './kinetic-link.ts';
import { BASE } from '../shared/paths.ts';
import { CODE_RE } from '../shared/protocol.ts';
import { codeFromLocation, isNative } from './platform.ts';

/** Set on the first page of an app start. The web view drops its session storage when the app closes. */
const FOLLOWED = 'launch-link-followed';

// Without a durable session marker, replaying the launch URL could trap Back in a loop.
function claimLaunch(): boolean {
  try {
    if (sessionStorage.getItem(FOLLOWED)) return false;
    sessionStorage.setItem(FOLLOWED, '1');
    return true;
  } catch {
    return false;
  }
}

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

function openPage(page: string, launch: boolean) {
  // Changing only the fragment leaves the old membership (including a denial) in memory.
  if (page.startsWith(location.pathname + location.search + '#invite=')) {
    history.replaceState(null, '', page);
    location.reload();
  } else if (launch) location.replace(page);
  else location.assign(page);
}

/**
 * Opens the room of the link that started the app once, and of each link that reaches it while it runs.
 * Each page runs this, and the app reports the same launch link to all of them until it closes.
 */
export async function followRoomLinks(): Promise<void> {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  if (claimLaunch()) {
    const launch = await App.getLaunchUrl().catch(() => undefined);
    const home = [BASE + '/', BASE + '/index.html', '/', '/index.html'].includes(location.pathname);
    const kineticHome = [BASE + '/kinetic/', BASE + '/kinetic/index.html'].includes(location.pathname);
    const canResume = (home || kineticHome) && !location.search && !location.hash;
    const page = launch ? roomPage(launch.url) : canResume ? resumeWorkshop(validRoom) : null;
    // The home page that only passed the link on leaves the history, so Back has no hidden step.
    if (page) openPage(page, true);
  }
  const params = new URLSearchParams(location.search);
  const workshop = ['room', 'draft', 'new', 'resume'].some((key) => params.has(key));
  if (!location.pathname.startsWith(BASE + '/kinetic/') || !workshop) clearWorkshop();
  await App.addListener('appUrlOpen', ({ url }) => {
    const page = roomPage(url);
    if (page) openPage(page, false);
  });
}
