import { describe, expect, it } from 'vitest';
import { projectsIn } from './index';
import { locales } from './locales';

describe.each(locales)('%s public store links', (lang) => {
  it('automatically sorts projects alphabetically by display name', () => {
    const names = projectsIn(lang).map((project) => project.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('shows store listings without duplicates and preserves existing Apple links', () => {
    const projects = projectsIn(lang);
    const storeLinks = projects.flatMap((project) => project.links);
    const play = storeLinks.filter((link) => link.href.startsWith('https://play.google.com/store/apps/details?id='));
    const apple = storeLinks.filter((link) => link.href.startsWith('https://apps.apple.com/'));
    expect(play).toHaveLength(16);
    expect(apple).toHaveLength(13);
    expect(new Set(apple.map((link) => link.href)).size).toBe(apple.length);
    expect(new Set(play.map((link) => link.href)).size).toBe(play.length);
    expect(play.every((link) => link.label.includes('Google Play'))).toBe(true);
    for (const project of projects) {
      if (project.links.some((link) => play.includes(link))) {
        expect(project.platforms).toContain('Android');
      }
      if (project.links.some((link) => apple.includes(link))) {
        expect(project.platforms.some((platform) => platform === 'iOS' || platform === 'iPhone')).toBe(true);
      }
    }
    expect(projects.find((project) => project.id === 'guitar-upscale')?.links).toEqual(
      expect.arrayContaining([
        { href: 'https://apps.apple.com/app/id6839152745', label: 'App Store' },
        { href: 'https://play.google.com/store/apps/details?id=com.workbenchsoft.guitarupscale', label: 'Google Play' },
        {
          href: 'https://play.google.com/store/apps/details?id=com.workbenchsoft.guitartuner',
          label: 'GuitarUp Tuner · Google Play',
        },
      ]),
    );
    expect(projects.find((project) => project.id === 'consdr')?.links).toContainEqual({
      href: 'https://apps.apple.com/au/app/id6839153175',
      label: 'App Store',
    });
    expect(projects.find((project) => project.id === 'property-trends')?.links).toContainEqual({
      href: 'https://apps.apple.com/au/app/id6839149962',
      label: 'App Store',
    });
    expect(projects.find((project) => project.id === 'lumiere-player')?.links).toEqual([]);
  });
});
