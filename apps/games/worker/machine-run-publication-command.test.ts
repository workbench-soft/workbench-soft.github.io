import { afterEach, expect, it, vi } from 'vitest';
import { runEnvelope, RUN_ACTOR } from './machine-run-control-fixture.ts';
import { roomCommand } from './machine-room-command.ts';
import { publicationGate, publicationRoom } from './machine-run-publication-fixture.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('does not send an uncommitted winning run-state when a pending fingerprint yields to automatic victory', async () => {
  vi.useFakeTimers();
  const { session, storage, queue, hooks, peers, existing, sent, sendState } = await publicationRoom();
  await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
  sent.length = 0;
  const hash = publicationGate(),
    write = publicationGate(),
    started = publicationGate(),
    digest = crypto.subtle.digest.bind(crypto.subtle);
  storage.pending = write.promise;
  storage.started = () => started.resolve();
  vi.spyOn(crypto.subtle, 'digest').mockImplementationOnce(async (algorithm, data) => {
    await hash.promise;
    return digest(algorithm, data);
  });
  const command = runEnvelope(session, { t: 'speed', speed: 2 });
  const pending = queue.run(() => roomCommand(session, peers, existing, command, hooks, sendState));
  await Promise.resolve();
  vi.advanceTimersByTime(70);
  expect(session.sim.won).toBe(true);
  hash.resolve();
  await pending;
  await started.promise;
  expect(sent.map(({ message }) => message.t)).toEqual(['run-reject']);
  write.resolve();
  await queue.run(() => undefined);
  expect(sent.map(({ message }) => message.t)).toEqual(['run-reject', 'state']);
  expect(sent[1].message).toMatchObject({ won: true, runControl: { phase: 'victory', tick: 1, controlRev: 2 } });
});
