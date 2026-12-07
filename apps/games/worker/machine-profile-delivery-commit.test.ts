import { expect, it } from 'vitest';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { creditKey } from './machine-personal-credit.ts';
import { linkProfile, PROFILE_DELIVERY_KEY, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { PROFILE } from './machine-profile-delivery-fixture.ts';
import { restartRun, RUN_ACTOR, runRoom } from './machine-run-control-fixture.ts';

it('commits earned credits and their delivery generation atomically, including disconnected contributors', async () => {
  const { session, storage } = await runRoom(levelBlueprint(3), 3);
  await linkProfile(storage, RUN_ACTOR, PROFILE);
  await session.edit(
    { t: 'put', part: { id: 'contributor', kind: 'ramp', x: 300, y: 300, a: 0 } },
    undefined,
    RUN_ACTOR,
  );
  const restored = await restartRun(storage);
  storage.fail = true;
  restored.sim.won = true;
  await expect(restored.victory()).rejects.toThrow('Storage unavailable');
  expect(restored.record.won).toBe(false);
  expect(storage.values.has(creditKey(RUN_ACTOR))).toBe(false);
  expect((await readProfileDeliveries(storage))[0].generation).toBe(1);
  storage.fail = false;
  restored.sim.won = true;
  await restored.victory();
  expect(storage.last[creditKey(RUN_ACTOR)]).toMatchObject({ completed: [3] });
  expect(storage.last[PROFILE_DELIVERY_KEY]).toMatchObject([{ generation: 2, delivered: 0 }]);
  expect((await restartRun(storage)).record.won).toBe(true);
});
