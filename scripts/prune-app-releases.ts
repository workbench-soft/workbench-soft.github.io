import { execFileSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { hasReplacementFor, releasesToPrune, type Release } from './app-release-retention.ts';

const repository = 'workbench-soft/workbench-soft.github.io';
const apply = process.argv.includes('--apply');
if (apply && (process.env.GITHUB_REPOSITORY !== repository || !process.env.GITHUB_ACTIONS)) {
  throw new Error('Release removal requires the Workbench Soft downloads workflow.');
}

function api(...args: string[]): string {
  return execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

const endpoint = `repos/${repository}/releases`;
const pages = JSON.parse(api('--paginate', '--slurp', `${endpoint}?per_page=100`)) as Release[][];
const plan = releasesToPrune(pages.flat());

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
