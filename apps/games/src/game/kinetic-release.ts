export type Update = { version: string; size: number };
type Asset = { name: string; size: number; state: string };
type Release = { tag_name: string; draft: boolean; prerelease: boolean; assets: Asset[] };
export function buildNumber(version: string): number {
  const match = /^\d{4}\.\d{2}\.\d{2}\.(\d{1,9})$/.exec(version);
  return Number(match?.[1] ?? 0);
}

export function latest(releases: Release[], installed: number): Update | undefined {
  let candidate: Update | undefined;
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    if (!release.tag_name.startsWith('kinetic-v')) continue;
    const version = release.tag_name.slice('kinetic-v'.length);
    const build = buildNumber(version);
    if (!build || build <= installed) continue;
    const apk = release.assets.find((a) => a.name === 'Kinetic-' + version + '-android.apk' && a.state === 'uploaded');
    if (!apk || !Number.isSafeInteger(apk.size) || apk.size < 1) continue;
    installed = build;
    candidate = { version, size: apk.size };
  }
  return candidate;
}
