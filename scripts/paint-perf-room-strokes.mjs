import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { change } from '../apps/paint/test/helpers.mjs';
import { envelope, roots } from '../apps/paint/test/v2-helpers.mjs';
import { size } from './paint-perf-room-fixture.mjs';
import { round } from './paint-perf-stats.mjs';

const length = 600;
const width = 40;
// A stalled disk shows up as a slow sample. Only a lost answer stops the measurement.
const patience = 30_000;

// A brush stroke 600 px long and 40 px wide with a color per pixel, so it doesn't compress.
function brushStroke(room, author, index) {
  const left = (index * 97) % (size.width - length);
  const top = (index * 41) % (size.height - width);
  const runs = Array.from({ length: width }, (_, row) => ({
    start: (top + row) * size.width + left,
    rgba: Uint8Array.from(randomBytes(length * 4)),
  }));
  const operation = {
    id: randomUUID(),
    author,
    epoch: 1,
    layerId: room.layerId,
    kind: 'patch',
    patch: { pixelCount: size.width * size.height, runs },
  };
  const update = change(room.doc, () => room.doc.getArray(roots.raster).push([operation]));
  return envelope(room.doc, update);
}

// Two members draw in turn, 10 strokes per second together. The Worker accepts 8 per member.
export async function measureStrokes(room, count, from = 0) {
  const { peers, members } = room;
  const watcher = peers.at(-1);
  for (const peer of peers) peer.messages.length = peer.received.length = 0;
  const acknowledged = [];
  const delivered = [];
  let sentBytes = 0;
  let last;
  for (let index = 0; index < count; index++) {
    const turn = index % 2;
    const body = brushStroke(room, members[turn].id, from + index);
    const start = performance.now();
    peers[turn].send(body);
    const ack = await peers[turn].wait(
      (message) => ['ack', 'reject'].includes(message.type) && message.id === body.id,
      patience,
    );
    assert.equal(ack.type, 'ack', ack.reason);
    acknowledged.push(performance.now() - start);
    await watcher.wait((message) => message.type === 'update' && message.revision === ack.revision, patience);
    const update = watcher.received.find(
      ({ message }) => message.type === 'update' && message.revision === ack.revision,
    );
    delivered.push(update.at - start);
    sentBytes += JSON.stringify(body).length;
    last = { body, ack, turn };
    await delay(Math.max(0, start + 100 - performance.now()));
  }
  const strokePixels = length * width * 4 * count;
  return {
    last,
    summary: {
      strokes: count,
      wireBytesPerPixelByte: round(sentBytes / strokePixels),
      peerKBPerStroke: round(watcher.received.reduce((sum, item) => sum + item.bytes, 0) / count / 1000),
      acknowledgedMs: acknowledged,
      deliveredMs: delivered,
    },
  };
}
