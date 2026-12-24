import { describe, expect, it } from 'vitest';
import { GAMES, ROUTES } from '../src/site/routes.ts';
import { appEntry, appPage } from './app-entry.ts';

const page = (path: string) => appPage(new URL(path, 'https://localhost'));

/** Runs the script of the entry page at an address and returns where it goes. */
function follow(path: string): string {
  const script = appEntry.match(/<script>([^]*)<\/script>/)![1];
  let target = '';
  const { pathname, search, hash } = new URL(path, 'https://localhost');
  new Function('location', script)({ pathname, search, hash, replace: (url: string) => (target = url) });
  return target;
}

describe('the entry page of the apps', () => {
  it('starts on the games home page', () => {
    expect(page('/')).toBe('/games/index.html');
    expect(page('/index.html')).toBe('/games/index.html');
  });

  it('opens the page in the folder of each game link', () => {
    for (const game of GAMES)
      for (const path of Object.values(ROUTES[game])) expect(follow(path)).toBe(`${path}index.html`);
  });

  it('keeps the room code, the options and the hash', () => {
    expect(follow('/games/room/?code=ABCDEF&mode=duel#top')).toBe('/games/room/index.html?code=ABCDEF&mode=duel#top');
    expect(follow('/games/kinetic')).toBe('/games/kinetic/index.html');
  });
});
