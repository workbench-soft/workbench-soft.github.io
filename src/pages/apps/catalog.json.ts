import { projects } from '../../data/projects';

export const prerender = true;

// Public metadata only: the phone can list apps even if they have no APK release.
export function GET(): Response {
  const apps = projects
    // A client app joins when it ships on Android, so the updater offers its APK. Client sites stay out.
    .filter(
      (project) =>
        ['app', 'tool', 'internal'].includes(project.kind) ||
        (project.kind === 'client' && project.platforms.includes('Android')),
    )
    .map((project) => {
      const repo = project.repo?.split('/')[0];
      // Prefer the Android install page when the project offers a store build.
      const play = project.links.find((link) => link.href.startsWith('https://play.google.com/store/apps/details?'));
      const store =
        project.id === 'consdr' ? 'https://play.google.com/store/apps/details?id=com.workbenchsoft.consdr' : play?.href;
      const link = store ?? project.links[0]?.href ?? (repo ? `https://github.com/workbench-soft/${repo}` : null);
      return {
        id: project.id,
        name: project.name,
        platforms: project.platforms,
        url: link ? new URL(link, 'https://workbench-soft.com').href : null,
      };
    });

  // Standalone apps inside larger projects need their own cards before the first APK.
  apps.push({
    id: 'kinetic',
    name: 'Kinetic',
    platforms: ['Android', 'Web'],
    url: 'https://games.workbench-soft.com/games/kinetic/',
  });
  apps.push({
    id: 'guitarup-tuner',
    name: 'GuitarUp Tuner',
    platforms: ['Android'],
    url: 'https://github.com/workbench-soft/workbench-soft.github.io/releases?q=guitar-upscale',
  });
  return new Response(JSON.stringify(apps), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}
