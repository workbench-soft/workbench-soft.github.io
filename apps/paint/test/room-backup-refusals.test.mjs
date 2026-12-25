import { access, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { assert, startService } from './helpers.mjs';
import { backupCommand, failure } from './room-backup-fixture.mjs';
import { checkpointFixture } from './v3-generation-fixture.mjs';
import { negotiated } from './v3-fixture.mjs';

test('a wrong key, a taken folder, a closed gate and a damaged file are refused', { timeout: 60_000 }, async (t) => {
  const service = await startService({ enableV3: true });
  t.after(() => service.close());
  const { f } = await checkpointFixture(negotiated(service));
  const tool = await backupCommand((task) => t.after(task), service);
  assert.match(await failure(tool.backup(f.data.room, 'f'.repeat(64))), /access/);
  await assert.rejects(access(tool.folder), 'A stopped backup leaves no folder that looks complete');
  await tool.backup(f.data.room, f.ownerToken);
  assert.match(await failure(tool.backup(f.data.room, f.ownerToken)), /already exists/);

  const production = await startService();
  t.after(() => production.close());
  const { origin } = await production.runtime.ready;
  const closed = tool.command('restore', { folder: tool.folder, 'key-file': tool.keyFile, service: origin });
  assert.match(await failure(closed), /does not create version 3 rooms/);
  await assert.rejects(access(tool.keyFile), 'A refused room leaves no key file');

  const [name] = await readdir(join(tool.folder, 'assets'));
  await writeFile(join(tool.folder, 'assets', name), new Uint8Array(4));
  assert.match(await failure(tool.verify()), /is damaged/);
  assert.match(await failure(tool.restore()), /is damaged/);
});
