import assert from 'node:assert/strict';
import { mkdir, readFile, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { Page } from 'playwright';
import { validateReplayDocument } from '../src/shared/machine-replay-document.ts';
import { runState, runView } from './kinetic-run-observer.ts';
import type { TraceWatch } from './kinetic-trace-observer.ts';
import { openTrace, traceReady, traceShot } from './kinetic-trace-support.ts';

export async function traceDownload(page: Page, action: () => Promise<unknown>, filename: string) {
  const pending = page.waitForEvent('download');
  await action();
  const download = await pending;
  assert.match(download.suggestedFilename(), /\.kinetic-replay\.json$/);
  const directory = process.env.KINETIC_SCREENSHOT_DIR ?? (await mkdtemp(join(tmpdir(), 'kinetic-trace-')));
  await mkdir(directory, { recursive: true });
  const path = join(directory, filename + '.kinetic-replay.json');
  await download.saveAs(path);
  const raw = await readFile(path, 'utf8');
  return { path, raw, document: await validateReplayDocument(JSON.parse(raw)) };
}
export async function traceFiles(viewer: Page, watch: TraceWatch) {
  await openTrace(viewer, true);
  await traceReady(viewer);
  const request = watch.sent.findLast((value) => value.t === 'replay-request')!;
  assert.equal(request.expectedRev, runState(watch).rev);
  assert.equal(request.expectedControlRev, runView(watch).controlRev);
  await viewer.locator('#replay-name').fill('Native capture');
  const captured = await traceDownload(viewer, () => viewer.locator('#replay-export').click(), 'w07-trace-captured');
  assert.deepEqual(captured.document.blueprint.design, runState(watch).design);
  assert.equal(captured.document.checkpoint.tick, runView(watch).tick);
  assert.equal(captured.document.checkpoint.controlRev, runView(watch).controlRev);
  assert.equal(captured.document.blueprint.name, 'Native capture');
  await viewer.locator('#replay-import').setInputFiles(captured.path);
  await traceReady(viewer);
  assert.equal(await viewer.locator('#replay-part option').count(), captured.document.blueprint.design.parts.length);
  const changed = structuredClone(captured.document);
  changed.blueprint.design.parts[0].x += 1;
  for (const [name, raw, message] of [
    ['malformed', '{', 'valid Kinetic replay JSON'],
    ['version', JSON.stringify({ ...captured.document, schemaVersion: 999 }), 'matching Kinetic physics'],
    ['oversized', ' '.repeat(256 * 1024 + 1), 'at most 256 KiB'],
    ['changed-blueprint', JSON.stringify(changed), 'do not match its recorded run'],
  ] as const) {
    await viewer
      .locator('#replay-import')
      .setInputFiles({ name: name + '.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
    await viewer.locator('#replay-status[role="alert"]').waitFor();
    await viewer.waitForFunction(
      (expected) => document.getElementById('replay-status')?.textContent?.includes(expected),
      message,
    );
    assert.ok(
      (await viewer.locator('#replay-status').textContent())?.includes(message),
      name + ' has actionable feedback',
    );
    assert.equal(
      await viewer.locator('#replay-play').count(),
      0,
      'Failed import leaves no misleading playable preview',
    );
    await traceShot(viewer, 'import-' + name);
  }
  await viewer.locator('#replay-import').setInputFiles(captured.path);
  await traceReady(viewer);
  return captured;
}
