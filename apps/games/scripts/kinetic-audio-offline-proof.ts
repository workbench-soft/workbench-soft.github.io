import assert from 'node:assert/strict';
import type { BrowserContext } from 'playwright';
import { audioTransportStats } from './kinetic-audio-context.ts';

export function audioOfflineProof(context: BrowserContext) {
  const before = audioTransportStats(context);
  if (before) {
    assert.ok(before.openedTunnels > 0, 'Firefox app traffic must use the controlled transport');
    assert.equal(before.offline, true);
    assert.equal(before.activeSockets, 0, 'Offline transition closes all connections');
  }
  return () => {
    const after = audioTransportStats(context);
    if (!before || !after) return { method: 'Native browser offline mode' };
    assert.equal(after.offline, true);
    assert.equal(after.activeSockets, 0);
    assert.equal(after.pendingTunnels, 0);
    assert.equal(after.openedTunnels, before.openedTunnels, 'Offline navigation cannot open an upstream connection');
    return { method: 'Native offline mode and a closed HTTPS transport, including service workers', before, after };
  };
}
