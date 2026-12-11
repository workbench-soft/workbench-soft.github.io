// Extracts the English mission text into src/kinetic/i18n/missions/en.json
// (browser) and missions/final/en.json (Worker-only construction hints).
// --write regenerates them and drops translations whose English changed.
// --check lists stale English and gaps in the finished languages.
import { join } from 'node:path';
import { missionTextIssues, writeMissionText, type MissionSet } from '../src/kinetic/i18n/missions/check.ts';
import { clientMissionText, finalHintText } from '../src/kinetic/i18n/missions/source.ts';

const dir = join(import.meta.dirname, '../src/kinetic/i18n/missions');
const sets: MissionSet[] = [
  { dir, source: clientMissionText },
  { dir: join(dir, 'final'), source: finalHintText },
];

if (process.argv.includes('--write')) {
  for (const set of sets) {
    const dropped = writeMissionText(set);
    console.log(
      `${set.dir}: ${Object.keys(set.source()).length} English strings, ${dropped} stale translations dropped.`,
    );
  }
} else {
  const issues = sets.flatMap((set) => missionTextIssues(set));
  for (const issue of issues.slice(0, 50)) console.log(issue);
  console.log(`${issues.length} mission text issues.`);
  if (process.argv.includes('--check') && issues.length) process.exitCode = 1;
}
