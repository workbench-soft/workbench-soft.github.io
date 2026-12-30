export type Update = { version: string; size: number };
type Asset = { name: string; size: number; state: string };
type Release = { tag_name: string; draft: boolean; prerelease: boolean; assets: Asset[] };
export function latest(releases: Release[], installed: number): Update | undefined {
  let candidate: Update | undefined;
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const match = /^kinetic-v(\d{4}\.\d{2}\.\d{2}\.(\d{1,9}))$/.exec(release.tag_name);
    if (!match || Number(match[2]) <= installed) continue;
    const apk = release.assets.find((a) => a.name === 'Kinetic-' + match[1] + '-android.apk' && a.state === 'uploaded');
    if (!apk || !Number.isSafeInteger(apk.size) || apk.size < 1) continue;
    installed = Number(match[2]);
    candidate = { version: match[1], size: apk.size };
  }
  return candidate;
}
