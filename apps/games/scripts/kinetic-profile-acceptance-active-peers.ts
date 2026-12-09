import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { Participant, RoomRole } from '../src/shared/machine-participant.ts';
import { openCreditPeer, waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { createWorkshop, credits, type Workshop } from './kinetic-profile-acceptance-http.ts';
import { invite } from './kinetic-profile-acceptance-invite.ts';

export type Peer = ReturnType<typeof openCreditPeer>;
export type Snapshot = Awaited<ReturnType<typeof waitForCreditPeer>>;
export type Position = NonNullable<ReturnType<Peer['read']>['position']>;
export type RestartMember = { workshop: Workshop; member: Participant };

async function identified(workshop: Workshop, role: RoomRole): Promise<RestartMember> {
  const { participantId } = await credits(workshop);
  assert.ok(typeof participantId === 'string');
  return { workshop, member: { participantId, role } };
}

export async function createRestartMembers(count: number) {
  assert.ok([2, 4, 12].includes(count), 'Expected supported room size');
  const owner = await createWorkshop();
  const members = [await identified(owner, 'owner')];
  for (let i = 1; i < count; i++) {
    const role = count > 2 && i === count - 1 ? 'viewer' : 'editor';
    members.push(await identified(await invite(owner, role), role));
  }
  assert.equal(new Set(members.map(({ member }) => member.participantId)).size, count);
  return members;
}

export async function connectRestartPeers(members: RestartMember[]) {
  const peers = members.map(({ workshop }) => openCreditPeer(workshop));
  try {
    await Promise.all(
      peers.map(async (peer, index) => {
        await waitForCreditPeer(peer, (_, count) => count === members.length, 'all authenticated peers admitted');
        assert.deepEqual(peer.read().member, members[index].member, 'Stable authenticated member and role');
      }),
    );
    return peers;
  } catch (error) {
    for (const peer of peers) peer.close();
    throw error;
  }
}

export async function waitForFrame(peer: Peer, runId: string, ready: (frame: Position) => boolean) {
  const deadline = Date.now() + 20000;
  do {
    const { failure, position } = peer.read();
    assert.ok(!failure, 'Active restart socket failed before checkpoint');
    if (position?.runId === runId && ready(position)) return position;
    await delay(50);
  } while (Date.now() < deadline);
  throw Error('Active restart frame deadline exceeded');
}

export async function waitForCrash(peers: Peer[]) {
  // No socket is deliberately closed until the harness kills the Worker.
  const deadline = Date.now() + 20000;
  do {
    if (peers.every((peer) => peer.read().failure)) return;
    await delay(50);
  } while (Date.now() < deadline);
  throw Error('Expected all active sockets to be interrupted by Worker crash');
}

export function assertSameCheckpoint(actual: Snapshot, expected: Snapshot) {
  assert.equal(actual.rev, expected.rev);
  assert.equal(actual.level, expected.level);
  assert.deepEqual(actual.design, expected.design);
  assert.deepEqual(actual.live, expected.live);
  assert.deepEqual(actual.progress, expected.progress);
  assert.deepEqual(actual.signals, expected.signals);
  assert.deepEqual(actual.runControl, expected.runControl);
  assert.equal(actual.running, false);
  assert.equal(actual.won, false);
  assert.equal(actual.roomCompleted, expected.roomCompleted);
}

export function startFrameWindow(peers: Peer[]) {
  const baseline = peers.map((peer) => peer.read());
  const started = performance.now();
  return () => {
    const sampleMs = performance.now() - started;
    const samples = peers.map((peer, index) => {
      const { frames, frameBytes } = peer.read();
      return { frames: frames - baseline[index].frames, frameBytes: frameBytes - baseline[index].frameBytes };
    });
    const totalFrames = samples.reduce((sum, peer) => sum + peer.frames, 0);
    const totalFrameBytes = samples.reduce((sum, peer) => sum + peer.frameBytes, 0);
    assert.ok(sampleMs > 0 && totalFrames > 0 && totalFrameBytes > 0);
    assert.ok(samples.every((peer) => peer.frames > 0 && peer.frameBytes > 0));
    return { sampleMs, totalFrames, totalFrameBytes, clientRssBytes: process.memoryUsage().rss };
  };
}
