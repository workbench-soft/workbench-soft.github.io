import assert from 'node:assert/strict';
import type { Request } from 'playwright';
import { decodeBackup } from '../src/shared/machine-blueprint-backup.ts';
import { fields } from './message-shapes.ts';

export function kineticRequest(request: Request, url: URL) {
  const base = /^\/games\/ws\/machine(?:-private)?\/[a-f0-9]{24}/;
  const membership = new RegExp(base.source + '/membership$').test(url.pathname);
  const fork = url.pathname === '/games/ws/machine-private/fork';
  const roster = /^\/games\/ws\/machine-private\/[a-f0-9]{24}\/roster$/.test(url.pathname);
  if (!membership && !fork && !roster) return false;
  assert.equal(request.method(), 'POST');
  assert.equal(url.search, '');
  if (membership) assert.equal(request.postData(), null);
  else if (roster) assert.deepEqual(JSON.parse(request.postData()!), {});
  else {
    const body = fields(JSON.parse(request.postData()!), ['schemaVersion', 'catalogVersion', 'level', 'design']);
    const backup = decodeBackup({ ...body, name: 'Fixture validation', savedAt: 0 });
    assert.deepEqual(body, {
      schemaVersion: backup.schemaVersion,
      catalogVersion: backup.catalogVersion,
      level: backup.level,
      design: backup.design,
    });
  }
  return true;
}
