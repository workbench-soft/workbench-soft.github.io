// Byte limits follow the message format. Time limits leave room for a slow shared runner.
const limits = {
  presenceBytes: 4096,
  presencePeerKBPerSecond: 660,
  presenceP95Ms: 100,
  strokeWireRatio: 1.4,
  strokeP95Ms: 1000,
  retryP95Ms: 1000,
  coldStateP95Ms: 2000,
  rebuildP95Ms: 250,
};

export function roomBudgetMisses({ presence, flood, strokes, retryMs, replay }) {
  const over = (name, value, limit) => (value > limit ? [name + ' ' + value + ' over ' + limit] : []);
  return [
    ...over('presence bytes', presence.messageBytes, limits.presenceBytes),
    ...over('presence KB per second', presence.perPeerKBPerSecond, limits.presencePeerKBPerSecond),
    ...over('presence p95 ms', presence.latencyMs.p95, limits.presenceP95Ms),
    // The Worker may drop a few messages when timers bunch up. The editor sends the next one 50 ms later.
    ...(presence.delivered < 0.95 ? ['presence delivered ' + presence.delivered + ' under 0.95'] : []),
    ...flood.flatMap((item) => over('relayed flood messages', item.relayed, item.allowed)),
    ...over('stroke wire ratio', strokes.wireBytesPerPixelByte, limits.strokeWireRatio),
    ...over('stroke p95 ms', strokes.deliveredMs.p95, limits.strokeP95Ms),
    ...over('retry p95 ms', retryMs.p95, limits.retryP95Ms),
    ...replay.flatMap((item) => [
      ...over('replay p95 ms at ' + item.documentMB + ' MB', item.coldStateMs.p95, limits.coldStateP95Ms),
      ...over('rebuild p95 ms at ' + item.documentMB + ' MB', item.rebuildMs.p95, limits.rebuildP95Ms),
    ]),
  ];
}
