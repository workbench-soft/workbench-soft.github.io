import { test } from 'node:test';
import { startService } from './helpers.mjs';
import { run as case1 } from './cases-v1/reservation.mjs';
import { run as case2 } from './cases-v1/access-isolation.mjs';
import { run as case3 } from './cases-v1/slow-ingress.mjs';
import { run as case4 } from './cases-v1/memberships.mjs';
import { run as case5 } from './cases-v1/socket-admission.mjs';
import { run as case6 } from './cases-v1/default-fill.mjs';
import { run as case7 } from './cases-v1/durable-receipts.mjs';
import { run as case8 } from './cases-v1/viewer-bypasses.mjs';
import { run as case9 } from './cases-v1/candidate-isolation.mjs';
import { run as case10 } from './cases-v1/concurrent-edits.mjs';
import { run as case11 } from './cases-v1/presence.mjs';
import { run as case12 } from './cases-v1/restart.mjs';
import { run as case13 } from './cases-v1/checkpoint.mjs';
import { run as case14 } from './cases-v1/revocation.mjs';
import { run as case15 } from './cases-v1/expiry.mjs';
import { run as case16 } from './cases-v1/asset-lifetime.mjs';
import { run as case17 } from './cases-v1/large-assets.mjs';
import { run as case18 } from './cases-v1/initialization-assets.mjs';
import { run as case19 } from './cases-v1/rate-and-dependencies.mjs';
import { run as case20 } from './cases-v1/large-update.mjs';

test(
  'real Workers runtime: authenticated room, R2 assets, Yjs edits and durable restart',
  { timeout: 120_000 },
  async (t) => {
    const service = await startService();
    t.after(() => service.close());
    const context = { service };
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
    await case13(t, context);
    await case14(t, context);
    await case15(t, context);
    await case16(t, context);
    await case17(t, context);
    await case18(t, context);
    await case19(t, context);
    await case20(t, context);
    context.f.doc.destroy();
  },
);
