const KEY = 'kinetic-profiles-visible';

/**
 * Guest profiles, publication and community stay hidden from players.
 * `?profiles=1` shows them for the rest of the browser session, for acceptance runs.
 */
export function profilesVisible(): boolean {
  if (typeof location === 'undefined' || typeof sessionStorage === 'undefined') return false;
  try {
    if (new URLSearchParams(location.search).get('profiles') === '1') sessionStorage.setItem(KEY, '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
