import { readFile } from 'node:fs/promises';
import { campaignPlaytestReport } from '../src/shared/machine-campaign-playtest.ts';

const path = process.argv[2];
if (!path) throw Error('Usage: node scripts/kinetic-campaign-playtest.ts <anonymous-session-records.json>');
const report = campaignPlaytestReport(JSON.parse(await readFile(path, 'utf8')));
console.log(JSON.stringify(report, null, 2));
if (!report.ready) process.exitCode = 1;
