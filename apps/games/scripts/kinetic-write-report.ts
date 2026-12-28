import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { WriteSummary } from './kinetic-write-summary.ts';

async function main() {
  const [version, file] = process.argv.slice(2);
  if (!version || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(version) || !file) {
    console.error('Provide the Worker version and a JSON Lines file.');
    return 2;
  }
  const summary = new WriteSummary(version);
  const input = createReadStream(file, { encoding: 'utf8' });
  try {
    for await (const line of createInterface({ input, crlfDelay: Infinity })) {
      if (!line.trim()) continue;
      summary.add(JSON.parse(line));
    }
  } finally {
    input.destroy();
  }
  const report = summary.report();
  console.log(JSON.stringify(report, null, 2));
  const groups = [report.checkpoint, report.control, report.room];
  return report.invalid || groups.some((row) => row.failed) || !groups.some((row) => row.successful) ? 1 : 0;
}

try {
  process.exitCode = await main();
} catch {
  console.error('Could not read the JSON Lines export. No raw log entries were printed.');
  process.exitCode = 2;
}
