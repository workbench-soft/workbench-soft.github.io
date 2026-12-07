import { projectsIn } from '../i18n';
import type { Project } from './projects';
import { pathOf, type Lang } from '../i18n/locales';

export const publicApps = (lang: Lang = 'en') => projectsIn(lang).filter((project) => project.kind === 'app');

export const appPath = (project: Project, lang: Lang = 'en') => `${pathOf(lang)}apps/${project.id}/`;

export function appSchema(project: Project, home: string, lang: Lang = 'en') {
  const url = new URL(appPath(project, lang), home).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${url}#app`,
    name: project.name,
    url,
    description: project.lede,
    operatingSystem: project.platforms.join(', '),
    publisher: { '@id': `${home}#org` },
  };
}
