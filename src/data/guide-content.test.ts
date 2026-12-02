import { expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { locales } from '../i18n/locales';
import { guideProject, guideSections, guideUi } from './guide-content';

it('provides translated guide controls and references existing project screenshots', () => {
  for (const lang of locales) {
    expect(Object.values(guideUi[lang]).every(Boolean)).toBe(true);
  }
  for (const [slug, project] of Object.entries(guideProject)) {
    expect(readdirSync('src/pages/docs')).toContain(`${slug}.md`);
    const files = readdirSync(`src/assets/shots/${project.id}`).filter((file) => /\.(png|jpg|webp)$/.test(file));
    expect(new Set(project.shots).size).toBe(project.shots.length);
    expect(project.shots.every((index) => index >= 0 && index < files.length)).toBe(true);
  }
});

it('keeps heading order and original anchors in the guide contents', () => {
  const headings = [
    { depth: 1, slug: 'title', text: 'Title' },
    { depth: 2, slug: 'настройки', text: 'Настройки' },
    { depth: 3, slug: '音声', text: '音声' },
    { depth: 4, slug: 'detail', text: 'Detail' },
  ];
  expect(guideSections(headings)).toEqual(headings.slice(1, 3));
});
