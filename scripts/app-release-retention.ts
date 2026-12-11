export type Asset = { name: string; size: number; state: string };
export type Release = {
  id: number;
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  assets: Asset[];
};

type AppTag = { tag: string; channel: string; version: string; parts: number[] };
type AppRelease = AppTag & { release: Release };
export type RetentionGroup = { latest: AppRelease; old: AppRelease[] };

function appTag(tag: string): AppTag | undefined {
  const match = /^([a-z0-9][a-z0-9-]*)-v(\d+(?:\.\d+){1,3})$/.exec(tag);
  if (!match) return;
  const [, channel, version] = match;
  if (!channel || !version) return;
  const parts = version.split('.').map(Number);
  if (!parts.every(Number.isSafeInteger)) return;
  return { tag, channel, version, parts };
}

function appRelease(release: Release): AppRelease | undefined {
  if (release.draft || release.prerelease || !release.published_at) return;
  const identity = appTag(release.tag_name);
  return identity && { ...identity, release };
}

function compare(left: AppTag, right: AppTag): number {
  for (let index = 0; index < 4; index++) {
    const diff = (right.parts[index] ?? 0) - (left.parts[index] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

function assetName(name: string, version: string): string {
  const versionPattern = version.replaceAll('.', '\\.');
  return name.toLowerCase().replace(new RegExp(`(^|[^0-9])v?${versionPattern}(?=$|[^0-9])`, 'g'), '$1{version}');
}

export function hasReplacementFor(newer: Release, older: Release): boolean {
  const current = appRelease(newer);
  const previous = appRelease(older);
  if (!current || !previous || current.channel !== previous.channel || compare(current, previous) >= 0) return false;
  if (!newer.assets.every((asset) => asset.state === 'uploaded' && asset.size > 0)) return false;
  const installer = /\.(apk|aab|ipa|ipk|exe|msi|dmg|pkg|deb|rpm|appimage|zip|tar\.gz)$/i;
  if (!newer.assets.some((asset) => installer.test(asset.name))) return false;
  if (!older.assets.some((asset) => installer.test(asset.name))) return false;
  const available = new Set(newer.assets.map((asset) => assetName(asset.name, current.version)));
  return older.assets.every((asset) => available.has(assetName(asset.name, previous.version)));
}

export function releasesToPrune(releases: Release[]): RetentionGroup[] {
  const byChannel = new Map<string, AppRelease[]>();
  for (const release of releases) {
    const version = appRelease(release);
    if (!version) continue;
    const versions = byChannel.get(version.channel) ?? [];
    versions.push(version);
    byChannel.set(version.channel, versions);
  }
  const plan: RetentionGroup[] = [];
  for (const channel of byChannel.values()) {
    const [latest, ...others] = channel.toSorted(compare);
    if (!latest) continue;
    const old = others.filter((entry) => hasReplacementFor(latest.release, entry.release));
    if (old.length) plan.push({ latest, old });
  }
  return plan;
}

export function awaitingReleaseAssets(releases: Release[], plan: RetentionGroup[], tag: string): boolean {
  const published = appTag(tag);
  if (!published) return false;
  if (plan.some(({ latest }) => latest.channel === published.channel && compare(latest, published) <= 0)) return false;
  return releases.some((release) => {
    const previous = appRelease(release);
    return previous?.channel === published.channel && compare(published, previous) < 0;
  });
}
