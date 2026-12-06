import { writeFileSync } from 'node:fs';
import { auditV2Seeds } from '../src/shared/machine-v2-audit.ts';
import { v2CorpusSeeds } from '../src/shared/machine-v2-corpus.ts';
import { v2AuditIssues } from '../src/shared/machine-v2-audit-quality.ts';

const count = Number(process.env.KINETIC_V2_CORPUS ?? 1000);
if (count !== 100 && count !== 1000) throw Error('Select a 100-seed smoke or 1000-seed extended corpus');
const audit = await auditV2Seeds(v2CorpusSeeds(count));
const report = {
  commit: process.env.KINETIC_V2_AUDIT_COMMIT ?? process.env.GITHUB_SHA ?? 'local',
  generatedAt: new Date().toISOString(),
  ...audit,
};
writeFileSync('kinetic-v2-audit.json', JSON.stringify(report, null, 2) + '\n');
const { failures, seeds, ...summary } = audit;
console.log(
  'KINETIC_V2_AUDIT',
  JSON.stringify({ ...summary, failedSeeds: failures.length, sampledSeeds: seeds.length }),
);
const issues = v2AuditIssues(audit);
if (issues.length) throw Error(issues.join('; ') + '. See kinetic-v2-audit.json for bounded replay recipes.');
