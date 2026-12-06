import { test } from 'node:test';
import { startService, inviteMember } from './helpers.mjs';
import { initializeV2 } from './v2-helpers.mjs';
import { run as case1 } from './cases-v2/asset-admission.mjs';
import { run as case2 } from './cases-v2/asset-identities.mjs';
import { run as case3 } from './cases-v2/masked-results.mjs';
import { run as case4 } from './cases-v2/authored-history.mjs';
import { run as case5 } from './cases-v2/layer-lifecycle.mjs';
import { run as case6 } from './cases-v2/metadata-guards.mjs';
import { run as case7 } from './cases-v2/checkpoint.mjs';
import { run as case8 } from './cases-v2/generations.mjs';
import { run as case9 } from './cases-v2/restart.mjs';
import { run as case10 } from './cases-v2/large-results.mjs';
import { run as case11 } from './cases-v2/retained-pixels.mjs';
import { run as case12 } from './cases-v2/generation-retention.mjs';

test(
  'real Workers v2: immutable results, guarded lifecycle and explicit durable generations',
  { timeout: 120_000 },
  async (t) => {
    const service = await startService();
    t.after(() => service.close());
    const f = await initializeV2(service),
      owner = f.data.member.id;
    const editor = await inviteMember(service, f, 'editor'),
      viewer = await inviteMember(service, f, 'viewer');
    const context = { service, f, owner, editor, viewer };
    await case1(t, context);
    await case2(t, context);
    await case3(t, context);
    await case4(t, context);
    await case5(t, context);
    await case6(t, context);
    await case7(t, context);
    await case8(t, context);
    await case9(t, context);
    await case10(t, context);
    await case11(t, context);
    await case12(t, context);
    context.f.doc.destroy();
  },
);
