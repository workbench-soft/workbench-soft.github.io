import { distribution } from './paint-perf-stats.mjs';

const mostOf = (items, key) => Math.max(...items.map((item) => item[key]));
const pool = (items, key) => distribution(items.flatMap((item) => item[key]));

// One run has too few strokes and restarts for a p95, so the runs are pooled.
export function poolRooms(rooms) {
  const presence = rooms.map((room) => room.presence);
  const strokes = rooms.flatMap((room) => room.strokes);
  const replays = rooms.flatMap((room) => room.replay);
  return {
    runs: rooms.length,
    presence: {
      peers: presence[0].peers,
      messageBytes: mostOf(presence, 'messageBytes'),
      perPeerPerSecond: mostOf(presence, 'perPeerPerSecond'),
      perPeerKBPerSecond: mostOf(presence, 'perPeerKBPerSecond'),
      delivered: Math.min(...presence.map((item) => item.delivered)),
      latencyMs: pool(presence, 'latencyMs'),
    },
    flood: rooms.map((room) => room.flood),
    strokes: {
      wireBytesPerPixelByte: mostOf(strokes, 'wireBytesPerPixelByte'),
      peerKBPerStroke: mostOf(strokes, 'peerKBPerStroke'),
      acknowledgedMs: pool(strokes, 'acknowledgedMs'),
      deliveredMs: pool(strokes, 'deliveredMs'),
    },
    retryMs: pool(rooms, 'retryMs'),
    replay: [...new Set(replays.map((item) => item.strokes))].map((count) => {
      const same = replays.filter((item) => item.strokes === count);
      return {
        strokes: count,
        documentMB: mostOf(same, 'documentMB'),
        coldStateMs: pool(same, 'coldStateMs'),
        rebuildMs: pool(same, 'rebuildMs'),
      };
    }),
  };
}
