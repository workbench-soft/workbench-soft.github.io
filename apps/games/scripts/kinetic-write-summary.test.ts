import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { WriteSummary } from './kinetic-write-summary.ts';

const event = {
  tag: 'KINETIC_EVENT',
  event: 'room_write',
  schemaVersion: 1,
  version: 'release',
  anonymous: 0,
  participants: 12,
  checkpoint: true,
  ok: true,
  source: 'checkpoint',
  writeMs: 0,
};

it('uses the middle pair and nearest rank, keeping failures separate', () => {
  const summary = new WriteSummary('release');
  for (let writeMs = 19; writeMs >= 0; writeMs--) summary.add({ ...event, writeMs });
  summary.add({ ...event, ok: false, writeMs: 999 });
  summary.add({ ...event, source: 'room', writeMs: 4 });
  expect(summary.report().checkpoint).toEqual({ successful: 20, failed: 1, medianMs: 9.5, p95Ms: 18 });
  expect(summary.report().room.medianMs).toBe(4);
  expect(summary.report().control.p95Ms).toBeNull();
});

it('counts reported drops across the release and excludes unrelated saves', () => {
  const summary = new WriteSummary('release');
  summary.add({ ...event, anonymous: 1, dropped: 3 });
  summary.add({ ...event, participants: 4, dropped: 2 });
  summary.add({ ...event, version: 'old', dropped: 10 });
  summary.add({ ...event, checkpoint: false });
  summary.add({ ...event, writeMs: -1 });
  summary.add({ ...event, source: 'unknown' });
  summary.add({ ...event, room: 'sensitive' });
  expect(summary.report()).toMatchObject({
    reportedDropsAcrossRooms: 5,
    invalid: 2,
    checkpoint: { successful: 1, medianMs: 0, p95Ms: 0 },
  });
  expect(JSON.stringify(summary.report())).not.toContain('sensitive');
});

it('runs the documented command in Node without a TypeScript loader', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kinetic-report-'));
  try {
    const file = join(dir, 'events.jsonl');
    writeFileSync(file, JSON.stringify(event) + '\n');
    const script = join(import.meta.dirname, 'kinetic-write-report.ts');
    const output = execFileSync(process.execPath, [script, 'release', file], { encoding: 'utf8' });
    expect(JSON.parse(output)).toMatchObject({ checkpoint: { successful: 1, failed: 0, p95Ms: 0 } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
