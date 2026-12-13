import { describe, expect, it } from 'vitest';
import { menuSection, menuSectionUrl } from './menu-navigation.ts';

describe('Main menu navigation', () => {
  it('restores supported sections and ignores unknown fragments', () => {
    expect(menuSection('#campaigns')).toBe('campaigns');
    expect(menuSection('#lessons')).toBe('lessons');
    expect(menuSection('#settings')).toBe('settings');
    expect(menuSection('#workshop')).toBe('home');
    expect(menuSection('#invite=bad')).toBe('home');
    expect(menuSection('')).toBe('home');
  });

  it('preserves language and the entry address when navigating', () => {
    const entry = new URL('https://example.test/games/kinetic-menu/?lang=ru');
    const next = menuSectionUrl(entry, 'projects');
    expect(next.href).toBe(entry.href + '#projects');
    expect(menuSectionUrl(next, 'home').href).toBe(entry.href);
  });
});
