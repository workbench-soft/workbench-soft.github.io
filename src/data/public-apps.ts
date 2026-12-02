import { projectsIn } from '../i18n';
import type { Project } from './projects';

export const publicApps = () => projectsIn('en').filter((project) => project.kind === 'app');

export const appPath = (project: Project) => `/apps/${project.id}/`;

export function appSchema(project: Project, home: string) {
  const url = new URL(appPath(project), home).href;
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
