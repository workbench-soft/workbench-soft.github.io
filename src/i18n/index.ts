import { projects, type Project } from '../data/projects';
import { services, steps } from '../data/studio';
import { en } from './en';
import type { Lang } from './locales';
import type { Catalog, Ui } from './types';
import de from './de';
import es from './es';
import fr from './fr';
import ja from './ja';
import ko from './ko';
import nb from './nb';
import ru from './ru';
import zh from './zh';

export const catalogs: Record<Exclude<Lang, 'en'>, Catalog> = { ru, de, fr, es, zh, ja, ko, nb };

export const ui = (lang: Lang): Ui => (lang === 'en' ? en : catalogs[lang].ui);

// Public listings verified against the Workbench Soft Google Play developer catalog.
// Keep testing-only apps out of this list. Store names are shared across languages.
const playPackages: Record<string, string[]> = {
  spotthecam: ['spotthecam'],
  shuttrix: ['shuttrix'],
  'guitar-upscale': ['guitarupscale', 'guitartuner'],
  tickalot: ['tickalot'],
  keeppad: ['keeppad'],
  farnear: ['farnear'],
  memoire: ['memoire'],
  skyaltar: ['skyaltar'],
  servohop: ['servohop'],
  consdr: ['consdr'],
  'property-trends': ['propertytrends'],
  games: ['games'],
  neurohop: ['neurohop'],
  tripforge: ['tripforge'],
  medpoisk: ['medpoisk'],
};

// App Store Connect records documented in each app's docs/features.md.
// Public availability may vary while Apple reviews or rolls out the listing.
const appleAppIds: Record<string, string> = {
  'guitar-upscale': '6839152745',
  consdr: '6839153175',
  'property-trends': '6839149962',
};

function withStoreLinks(project: Project): Project {
  const packages = playPackages[project.id] ?? [];
  const appleId = appleAppIds[project.id];
  const links = packages.map((id) => ({
    href: `https://play.google.com/store/apps/details?id=com.workbenchsoft.${id}`,
    label: id === 'guitartuner' ? 'GuitarUp Tuner · Google Play' : 'Google Play',
  }));
  if (appleId && !project.links.some((link) => link.href.includes(`id${appleId}`))) {
    links.push({ href: `https://apps.apple.com/app/id${appleId}`, label: 'App Store' });
  }
  const newLinks = links.filter((link) => !project.links.some((existing) => existing.href === link.href));
  return {
    ...project,
    platforms:
      packages.length && !project.platforms.includes('Android') ? [...project.platforms, 'Android'] : project.platforms,
    links: [...project.links, ...newLinks],
  };
}

export function projectsIn(lang: Lang): Project[] {
  const sorted = [...projects].sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en'));
  if (lang === 'en') return sorted.map(withStoreLinks);
  const texts = catalogs[lang].projects;
  return sorted.map((p) => {
    const t = texts[p.id];
    return withStoreLinks({
      ...p,
      tagline: t.tagline,
      lede: t.lede,
      // A link into the astrology section opens it in the same language.
      links: p.links.map((l, i) => ({
        href: l.href.startsWith('/skyaltar/astrology/') ? `/${lang}${l.href}` : l.href,
        label: t.links[i],
      })),
      groups: t.groups.map((g, gi) => ({
        title: g.title,
        features: g.features.map(([name, text], fi) => ({ name, text, key: p.groups[gi].features[fi].name })),
      })),
    });
  });
}

export const servicesIn = (lang: Lang) =>
  lang === 'en' ? services : services.map((s, i) => ({ ...s, ...catalogs[lang].services[i] }));

export const stepsIn = (lang: Lang) => (lang === 'en' ? steps : catalogs[lang].steps);
