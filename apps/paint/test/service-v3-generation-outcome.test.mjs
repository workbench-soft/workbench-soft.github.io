import { test } from 'node:test';
import { assert, startService, successful } from './helpers.mjs';
import { negotiated, state } from './v3-fixture.mjs';
import { checkpointFixture } from './v3-generation-fixture.mjs';

test(
  'V3 outcome proves non-acceptance, preserves exact receipts and refuses unknown outcomes',
  { timeout: 120_000 },
  async (t) => {
    const raw = await startService({ enableV3: true, enableV3Generations: true });
    t.after(() => raw.close());
    const service = negotiated(raw);
    const g = await checkpointFixture(service);
    t.after(() => {
      g.f.doc.destroy();
      g.candidate.destroy();
    });
    const { f, current } = g;
    const outcome = (json, token = f.ownerToken) =>
      service.request(f.path + '/generations/outcome', { method: 'POST', token, json });
    const accepted = g.request();
    const stale = g.request(g.candidate, { expectedRevision: current.revision - 1 });
    const competing = g.request();
    assert.equal((await outcome(accepted)).status, 409);
    assert.equal((await outcome(stale, g.viewer.token)).status, 403);
    assert.equal((await outcome(stale, g.editor.token)).status, 403);
    assert.deepEqual(await successful(await outcome(stale)), {
      v: 1,
      type: 'generation-rejected',
      id: stale.id,
      expectedEpoch: 1,
      expectedRevision: stale.expectedRevision,
      epoch: 1,
      revision: current.revision,
    });
    assert.equal((await state(service, f)).revision, current.revision);
    const receipt = await successful(await g.submit(accepted));
    assert.deepEqual(await successful(await outcome(accepted)), receipt);
    assert.equal((await outcome({ ...accepted, expectedRevision: current.revision - 1 })).status, 409);
    assert.deepEqual(await successful(await outcome(competing)), {
      v: 1,
      type: 'generation-rejected',
      id: competing.id,
      expectedEpoch: 1,
      expectedRevision: current.revision,
      epoch: 2,
      revision: receipt.revision,
    });
    await raw.restart();
    assert.deepEqual(await successful(await outcome(accepted)), receipt);
    assert.equal((await successful(await outcome(competing))).type, 'generation-rejected');
    assert.equal((await state(service, f)).revision, receipt.revision);
  },
);
