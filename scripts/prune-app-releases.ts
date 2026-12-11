import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import { awaitingReleaseAssets, hasReplacementFor, releasesToPrune, type Release } from './app-release-retention.ts';

const repository = 'workbench-soft/workbench-soft.github.io';
const apply = process.argv.includes('--apply');
if (apply && (process.env.GITHUB_REPOSITORY !== repository || !process.env.GITHUB_ACTIONS)) {
  throw new Error('Release removal requires the Workbench Soft downloads workflow.');
}

function api(...args: string[]): string {
  return execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

const endpoint = `repos/${repository}/releases`;
function listReleases(): Release[] {
  const pages = JSON.parse(api('--paginate', '--slurp', `${endpoint}?per_page=100`)) as Release[][];
  return pages.flat();
}

const eventPath = process.env.GITHUB_EVENT_PATH;
const event: { release?: { tag_name?: string } } | undefined =
  process.env.GITHUB_EVENT_NAME === 'release' && eventPath ? JSON.parse(readFileSync(eventPath, 'utf8')) : undefined;
const tag = event?.release?.tag_name;
let releases = listReleases();
let plan = releasesToPrune(releases);
for (let retry = 0; tag && retry < 6 && awaitingReleaseAssets(releases, plan, tag); retry++) {
  console.log(`Waiting for the uploaded replacement for ${tag}`);
  await setTimeout(20_000);
  releases = listReleases();
  plan = releasesToPrune(releases);
}

for (const { latest, old } of plan) {
  for (const candidate of old) {
    console.log(`${apply ? 'Checking' : 'Would remove'} ${candidate.tag}; keep ${latest.tag}`);
    if (!apply) continue;
    const keep = JSON.parse(api(`${endpoint}/${latest.release.id}`)) as Release;
    const remove = JSON.parse(api(`${endpoint}/${candidate.release.id}`)) as Release;
    if (keep.tag_name !== latest.tag || remove.tag_name !== candidate.tag || !hasReplacementFor(keep, remove)) {
      console.log(`Kept ${candidate.tag} because its replacement changed.`);
      break;
    }
    api('--method', 'DELETE', `${endpoint}/${remove.id}`);
    console.log(`Removed release ${candidate.tag}`);
    await setTimeout(1000);
  }
}
