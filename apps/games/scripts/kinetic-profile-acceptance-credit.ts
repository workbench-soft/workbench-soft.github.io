import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { openCreditPeer, waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { verifyRepeatedVictory } from './kinetic-profile-acceptance-credit-replay.ts';
import { credits, json, link, post, profilePost, status } from './kinetic-profile-acceptance-http.ts';
import type { Profile, Workshop } from './kinetic-profile-acceptance-http.ts';

const level = -19;
const driver = 'credit-driver';

async function invite(workshop: Workshop, role: 'editor' | 'viewer'): Promise<Workshop> {
  const issued = await post(workshop.path + '/invite', { role }, workshop.credential);
  status(issued, 201, 'Issue disposable room invitation');
  const { token } = await json(issued);
  assert.ok(typeof token === 'string');
  const joined = await post(workshop.path + '/membership', { invite: token });
  status(joined, 201, 'Redeem disposable room invitation');
  const credential = joined.headers.get('Set-Cookie')?.split(';')[0];
  assert.ok(credential?.startsWith('kinetic_member_v1='));
  assert.equal((await json(joined)).role, role);
  return { path: workshop.path, credential: credential! };
}

async function profileCredits(profile: Profile, credential = profile.credential) {
  const response = await profilePost('read', undefined, credential);
  status(response, 200, 'Read authenticated profile ledger');
  const value = await json(response);
  assert.ok(value.profileId === profile.id && value.credits, 'Expected authenticated profile ledger');
  return decodeVerifiedCredits(value.credits);
}

async function delivered(profile: Profile) {
  const deadline = Date.now() + 20000;
  do {
    const ledger = await profileCredits(profile);
    if (ledger.completed.includes(level)) return ledger;
    await delay(1000);
  } while (Date.now() < deadline);
  throw Error('Earned profile credit did not arrive before deadline');
}

// The two profile credentials already exist; no production state or extra profiles.
export async function verifyParticipantCredit(room: Workshop, original: Profile, secondDevice: string, other: Profile) {
  const editor = await invite(room, 'editor');
  const passive = await invite(room, 'editor');
  const viewer = await invite(room, 'viewer');
  status(await link(passive, other), 200, 'Link noncontributing editor');
  status(await link(viewer, other), 403, 'Viewer cannot link a profile');
  assert.deepEqual((await profileCredits(original)).completed, []);
  assert.deepEqual((await profileCredits(other)).completed, []);
  const peers: ReturnType<typeof openCreditPeer>[] = [];
  function connect(workshop: Workshop) {
    const peer = openCreditPeer(workshop);
    peers.push(peer);
    return peer;
  }
  try {
    const owner = connect(room);
    const active = connect(editor);
    const spectator = connect(viewer);
    const idle = connect(passive);
    await waitForCreditPeer(owner, (_, count) => count === 4, 'four authenticated peers');
    owner.send({ t: 'level', level });
    await waitForCreditPeer(owner, (state) => state.level === level, 'mission selected');
    owner.send({ t: 'put', part: { id: driver, kind: 'gearDrive', x: 480, y: 300, a: 0 } });
    await waitForCreditPeer(owner, (state) => state.design.parts.some((part) => part.id === driver), 'driver saved');
    owner.send({ t: 'link', from: driver, to: 'challenge-receiver' });
    await waitForCreditPeer(active, (state) => state.design.links.length === 1, 'durable construction');
    owner.close();
    await waitForCreditPeer(active, (_, count) => count === 3, 'contributor disconnected');
    active.send({ t: 'play' });
    for (const peer of [active, spectator, idle]) {
      await waitForCreditPeer(peer, (state) => state.won && state.roomCompleted === 1, 'authoritative victory');
    }
    assert.deepEqual((await credits(room)).completed, [level]);
    assert.deepEqual((await credits(editor)).completed, [level]);
    assert.deepEqual((await credits(passive)).completed, []);
    assert.deepEqual((await credits(viewer)).completed, []);
    const ledger = await delivered(original);
    const identity = await currentMissionProgressIdentity(level);
    assert.ok(identity, 'Expected current mission version');
    assert.deepEqual(ledger.completed, [level]);
    assert.deepEqual(ledger.identities, [identity]);
    assert.deepEqual(await profileCredits(original, secondDevice), ledger, 'Second device sees the same earned credit');
    const independent = await profileCredits(other);
    assert.deepEqual(independent.completed, [], 'Independent noncontributor profile is unchanged');
    const workshops = [room, editor, passive, viewer];
    const before = await Promise.all(workshops.map(credits));
    await verifyRepeatedVictory(room, active, peers);
    assert.deepEqual(await Promise.all(workshops.map(credits)), before, 'Room credit is exactly once after replay');
    assert.deepEqual(await profileCredits(original, secondDevice), ledger, 'Profile credit unchanged after replay');
    assert.deepEqual(await profileCredits(other), independent);
  } finally {
    for (const peer of peers) peer.close();
  }
  const evidence = { level, disconnected: true, devices: 2, rejoined: true, replayed: true };
  console.info('KINETIC_PARTICIPANT_CREDIT_ACCEPTANCE', JSON.stringify(evidence));
}
