import type { Project } from './projects';

type Link = Project['links'][number];
const browserApps = new Set([
  'memories',
  'spotthecam',
  'guitar-upscale',
  'tickalot',
  'keeppad',
  'farnear',
  'servohop',
  'consdr',
  'property-trends',
  'games',
  'tripforge',
  'skyaltar',
]);

/** Only associate links with a platform when the catalog explicitly supports that destination. */
export function installLinks(project: Project, platform: string): Link[] {
  if (platform === 'iOS' || platform === 'iPhone')
    return project.links.filter((link) => link.href.includes('apps.apple.com/'));
  if (platform === 'Android')
    return project.links.filter(
      (link) =>
        link.href.includes('play.google.com/') || (project.id === 'baristep' && link.href.includes('/releases?')),
    );
  if (platform === 'Web' && browserApps.has(project.id)) return project.links.slice(0, 1);
  if (project.id === 'langflip' || project.id === 'media-organizer') return project.links;
  return [];
}
