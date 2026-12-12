// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { profilesVisible } from './profiles-visible.ts';

afterEach(() => {
  sessionStorage.clear();
  history.replaceState(null, '', '/games/kinetic/');
});

describe('profilesVisible', () => {
  it('hides profiles from players by default', () => {
    expect(profilesVisible()).toBe(false);
  });

  it('shows them with ?profiles=1 for the rest of the session', () => {
    history.replaceState(null, '', '/games/kinetic/?profiles=1');
    expect(profilesVisible()).toBe(true);
    history.replaceState(null, '', '/games/kinetic/?draft=x');
    expect(profilesVisible()).toBe(true);
  });

  it('ignores other values', () => {
    history.replaceState(null, '', '/games/kinetic/?profiles=0');
    expect(profilesVisible()).toBe(false);
  });
});
