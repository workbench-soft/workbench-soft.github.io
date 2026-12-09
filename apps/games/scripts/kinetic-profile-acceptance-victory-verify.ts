import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Body } from '../src/shared/machine.ts';
import type { RunCheckpointV2 } from '../src/shared/machine-run-checkpoint.ts';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { connectRestartPeers, type RestartMember, type Snapshot } from './kinetic-profile-acceptance-active-peers.ts';
import { credits, type Profile } from './kinetic-profile-acceptance-http.ts';
import { readCredit } from './kinetic-profile-acceptance-restart-ledger.ts';
import { waitForLink } from './kinetic-profile-acceptance-link.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';

export type SavedVictory = {
  members: RestartMember[];
  profile: Profile;
  device: string;
  before: Snapshot;
  mode: 'before' | 'after';
};

async function witness(log: string) {
  const marker = 'KINETIC_TEST_VICTORY_WITNESS ';
  for (const line of (await readFile(log, 'utf8')).split('\n')) {
    const index = line.indexOf(marker);
    if (index < 0) continue;
    return JSON.parse(line.slice(line.indexOf('{', index), line.lastIndexOf('}') + 1)) as {
      checkpoint: RunCheckpointV2;
      tick: number;
      live: Body[];
      progress: number[];
      signals: string[];
    };
  }
  throw Error('Missing actual victory witness');
}

async function verifyCredits(saved: SavedVictory, won: boolean) {
  const ledgers = await Promise.all(saved.members.map(({ workshop }) => credits(workshop)));
  const completed = won ? [-19] : [];
  for (const [index, ledger] of ledgers.entries()) {
    assert.deepEqual(ledger.completed, index < 2 ? completed : []);
    assert.equal(ledger.sharedCompleted, completed.length);
  }
  await waitForLink(saved.members[0].workshop, saved.profile, true, 20000);
  const profile = await readCredit(saved.profile);
  assert.deepEqual(profile.completed, completed);
  if (won) assert.deepEqual(profile.identities, [await currentMissionProgressIdentity(-19)]);
  assert.deepEqual(profile, decodeVerifiedCredits(ledgers[0]));
  assert.deepEqual(await readCredit(saved.profile, saved.device), profile);
  return { ledgers, profile };
}

export async function recoverVictory(saved: SavedVictory, log: string) {
  const peers = await connectRestartPeers(saved.members);
  const editor = peers[1];
  try {
    const actual = await witness(log);
    const committed = saved.mode === 'after';
    const initial = await Promise.all(peers.map((p) => waitForCreditPeer(p, () => true, 'restored state')));
    for (const state of initial) {
      assert.equal(state.rev, saved.before.rev + Number(committed));
      assert.deepEqual(state.design, saved.before.design);
      assert.equal(state.won, committed);
      assert.equal(state.roomCompleted, Number(committed));
      assert.equal(state.running, false);
      assert.equal(state.runControl.runId, actual.checkpoint.runId);
      assert.equal(state.runControl.tick, actual.checkpoint.tick);
      assert.equal(state.runControl.controlRev, actual.checkpoint.controlRev);
      assert.equal(state.runControl.elapsedMs, actual.checkpoint.elapsedMs);
      assert.equal(state.runControl.phase, actual.checkpoint.phase);
    }
    await verifyCredits(saved, committed);
    if (!committed) editor.send({ t: 'play' });
    const finished = await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (s) => s.won && s.roomCompleted === 1, 'durable victory')),
    );
    for (const state of finished) {
      assert.equal(state.rev, saved.before.rev + 1);
      assert.equal(state.runControl.runId, actual.checkpoint.runId);
      assert.equal(state.runControl.tick, actual.tick);
      assert.deepEqual(state.live, actual.live);
      assert.deepEqual(state.progress, actual.progress);
      assert.deepEqual(state.signals, actual.signals);
    }
    const earned = await verifyCredits(saved, true);
    editor.send({ t: 'play' });
    await waitForCreditPeer(editor, (s) => s.won && s.rev > finished[1].rev, 'repeated victory');
    assert.deepEqual(await verifyCredits(saved, true), earned);
    const evidence = { mode: saved.mode, peers: 4, devices: 2, tick: actual.tick, replay: true };
    console.info('KINETIC_VICTORY_CRASH_ACCEPTANCE', JSON.stringify(evidence));
  } finally {
    for (const peer of peers) peer.close();
  }
}
