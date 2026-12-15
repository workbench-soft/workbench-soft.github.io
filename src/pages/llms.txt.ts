import { projects } from '../data/projects';
import { appPath } from '../data/public-apps';
import { email } from '../data/studio';
import { en } from '../i18n/en';
import { guideSlugs } from '../data/guide-catalog';
import { locales, names, pathOf } from '../i18n/locales';

export const prerender = true;

const site = 'https://workbench-soft.com';
const line = (p: (typeof projects)[number]) => {
  const href = new URL(p.kind === 'app' ? appPath(p) : (p.links[0]?.href ?? `/#${p.id}`), site).href;
  return `- [${p.name}](${href}): ${p.tagline} ${p.platforms.join(', ')}.`;
};

const guideTitles: Record<string, string> = {
  paint: 'Paint Studio',
  farnear: 'Farnear',
  medpoisk: 'MedPoisk',
  'guitarup-tuner': 'GuitarUp Tuner',
  lumiere: 'Lumiere Player',
  songfactory: 'Songfactory',
  workspace: 'Workspace tools',
};
const translatedGuides = locales
  .filter((lang) => lang !== 'en')
  .map((lang) => `- [${names[lang]} guides](${site}${pathOf(lang)}docs/).`);

// A map of the site for AI assistants, built from the same project list as the home page.
export function GET(): Response {
  const list = (kind: string) => projects.filter((p) => p.kind === kind).map(line);
  const text = [
    '# Workbench Soft',
    '',
    `> ${en.meta.org}`,
    '',
    `The home page lists each project with its features, in English at ${site}/ and in 8 more languages under /<code>/: ru, de, fr, es, zh, ja, ko, nb. Contact: ${email}.`,
    '',
    '## Apps',
    '',
    ...list('app'),
    '',
    '## Tools',
    '',
    `- [Online tools](${site}/tools/): free browser tools from Workbench Soft.`,
    `- [Workbench Paint](${site}/paint/): draw and retouch images locally in your browser.`,
    ...list('tool'),
    '',
    '## Guides',
    '',
    `- [Documentation](${site}/docs/): practical guides in nine languages.`,
    ...guideSlugs.map((slug) => `- [${guideTitles[slug] ?? slug}](${site}/docs/${slug}/).`),
    `- [Design system](${site}/docs/design-system/): shared design rules, tokens and components.`,
    ...translatedGuides,
    `- [Astrology guide](${site}/skyaltar/astrology/): articles on the signs, planets, houses, aspects, compatibility, the Chinese zodiac and numerology, from the makers of Sky Altar.`,
    `- [Memories guides](${site}/memories-mobile/guides/): photos from a QNAP or Synology NAS on the phone.`,
    `- [Workbench Games](https://games.workbench-soft.com/games/): free drawing and word party games in the browser.`,
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
