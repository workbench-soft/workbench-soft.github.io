import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { connectRestartPeers, createRestartMembers, waitForCrash } from './kinetic-profile-acceptance-active-peers.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { createProfile, issueTransfer, redeemTransfer, credits } from './kinetic-profile-acceptance-http.ts';
import { waitForLink } from './kinetic-profile-acceptance-link.ts';
import { readCredit } from './kinetic-profile-acceptance-restart-ledger.ts';
import { recoverVictory, type SavedVictory } from './kinetic-profile-acceptance-victory-verify.ts';

async function prepare(file: string, mode: 'before' | 'after') {
  const members = await createRestartMembers(4);
  const profile = await createProfile();
  const device = await redeemTransfer(await issueTransfer(profile));
  await waitForLink(members[0].workshop, profile, true, 20000);
  const peers = await connectRestartPeers(members);
  const [owner, editor] = peers;
  try {
    owner.send({ t: 'level', level: -19 });
    await waitForCreditPeer(owner, (s) => s.level === -19, 'reverse rotation mission selected');
    const id = 'victory-' + mode;
    owner.send({ t: 'put', part: { id, kind: 'gearDrive', x: 480, y: 300, a: 0 } });
    await waitForCreditPeer(owner, (s) => s.design.parts.some((p) => p.id === id), 'driver committed');
    owner.send({ t: 'link', from: id, to: 'challenge-receiver' });
    const states = await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (s) => s.design.links.length === 1, 'mechanism committed')),
    );
    const before = states[0];
    for (const member of members) assert.deepEqual((await credits(member.workshop)).completed, []);
    assert.deepEqual((await readCredit(profile)).completed, []);
    assert.deepEqual(await readCredit(profile, device), await readCredit(profile));
    const saved: SavedVictory = { members, profile, device, before, mode };
    await writeFile(file, JSON.stringify(saved), { flag: 'wx', mode: 0o600 });
    editor.send({ t: 'play' });
    await waitForCrash(peers);
    for (const peer of peers) {
      assert.equal(peer.read().snapshot?.won, false, 'Victory must not be published before crash');
      assert.equal(peer.read().snapshot?.roomCompleted, 0);
      assert.equal(peer.read().snapshot?.rev, before.rev);
    }
  } finally {
    for (const peer of peers) peer.close();
  }
}

const [phase, file, argument] = process.argv.slice(2);
assert.ok(file && argument && (phase === 'prepare' || phase === 'recover'));
if (phase === 'prepare') {
  assert.ok(argument === 'before' || argument === 'after');
  await prepare(file, argument);
} else {
  await recoverVictory(JSON.parse(await readFile(file, 'utf8')) as SavedVictory, argument);
}
