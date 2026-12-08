import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { openCreditPeer, waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { waitForLink } from './kinetic-profile-acceptance-link.ts';
import {
  createProfile,
  createWorkshop,
  credits,
  issueTransfer,
  json,
  profilePost,
  redeemTransfer,
  status,
  type Profile,
  type Workshop,
} from './kinetic-profile-acceptance-http.ts';

const level = -19;
const driver = 'restart-driver';
type Saved = {
  profile: Profile;
  device: string;
  room: Workshop;
  snapshot: Awaited<ReturnType<typeof waitForCreditPeer>>;
  roomCredit: Awaited<ReturnType<typeof credits>>;
  profileCredit: ReturnType<typeof decodeVerifiedCredits>;
};

async function readCredit(profile: Profile, credential = profile.credential) {
  const response = await profilePost('read', undefined, credential);
  status(response, 200, 'Read authenticated profile after commit');
  const value = await json(response);
  assert.equal(value.profileId, profile.id);
  return decodeVerifiedCredits(value.credits);
}

async function prepare(): Promise<Saved> {
  const profile = await createProfile();
  const device = await redeemTransfer(await issueTransfer(profile));
  const room = await createWorkshop();
  await waitForLink(room, profile, true, 20000);
  const peer = openCreditPeer(room);
  try {
    await waitForCreditPeer(peer, (_, count) => count === 1, 'owner admitted');
    peer.send({ t: 'level', level });
    await waitForCreditPeer(peer, (state) => state.level === level, 'mission selected');
    peer.send({ t: 'put', part: { id: driver, kind: 'gearDrive', x: 480, y: 300, a: 0 } });
    await waitForCreditPeer(peer, (state) => state.design.parts.some((part) => part.id === driver), 'driver saved');
    peer.send({ t: 'link', from: driver, to: 'challenge-receiver' });
    await waitForCreditPeer(peer, (state) => state.design.links.length === 1, 'connection saved');
    peer.send({ t: 'play' });
    const snapshot = await waitForCreditPeer(peer, (state) => state.won && state.roomCompleted === 1, 'victory committed');
    await waitForLink(room, profile, true, 20000);
    const roomCredit = await credits(room);
    const profileCredit = await readCredit(profile);
    assert.deepEqual(roomCredit.completed, [level]);
    assert.deepEqual(profileCredit.completed, [level]);
    assert.deepEqual(profileCredit.identities, [await currentMissionProgressIdentity(level)]);
    assert.deepEqual(await readCredit(profile, device), profileCredit);
    return { profile, device, room, snapshot, roomCredit, profileCredit };
  } finally {
    peer.close();
  }
}

async function recover(saved: Saved) {
  const peer = openCreditPeer(saved.room);
  try {
    const restored = await waitForCreditPeer(peer, (_, count) => count === 1, 'owner admitted after worker restart');
    const { snapshot, roomCredit, profileCredit } = saved;
    assert.equal(restored.rev, snapshot.rev);
    assert.equal(restored.level, snapshot.level);
    assert.equal(restored.won, true);
    assert.equal(restored.roomCompleted, 1);
    assert.deepEqual(restored.design, snapshot.design);
    assert.deepEqual(await credits(saved.room), roomCredit);
    assert.deepEqual(await readCredit(saved.profile), profileCredit);
    assert.deepEqual(await readCredit(saved.profile, saved.device), profileCredit);
    await waitForLink(saved.room, saved.profile, true, 20000);
    console.info('KINETIC_RESTART_CREDIT_ACCEPTANCE', JSON.stringify({ level, devices: 2, revision: restored.rev }));
  } finally {
    peer.close();
  }
}

// Both phases use disposable localhost credentials and a private runner file.
const [phase, file] = process.argv.slice(2);
assert.ok(file && (phase === 'prepare' || phase === 'recover'), 'Expected restart phase and fixture file');
if (phase === 'prepare') {
  await writeFile(file, JSON.stringify(await prepare()), { mode: 0o600, flag: 'wx' });
} else {
  await recover(JSON.parse(await readFile(file, 'utf8')) as Saved);
}
