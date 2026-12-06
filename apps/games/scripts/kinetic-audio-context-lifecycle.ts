import assert from 'node:assert/strict';
import type { BrowserContext } from 'playwright';
import type { AudioPrivacyGuard } from './kinetic-audio-privacy-routing.ts';
import type { AudioTransport } from './kinetic-audio-transport.ts';

export function controlAudioContext(context: BrowserContext, guard: AudioPrivacyGuard, transport?: AudioTransport) {
  let transition = Promise.resolve();
  let closing: Promise<void> | undefined;
  const setOffline = context.setOffline.bind(context);
  if (transport) {
    context.setOffline = (offline) => {
      const next = transition.then(async () => {
        assert.ok(!closing, 'The audio test context is closing');
        try {
          if (offline) {
            await transport.setOffline(true);
            await setOffline(true);
            await guard.pause();
          } else {
            await guard.resume();
            await setOffline(false);
            assert.ok(!closing, 'The audio test context closed during reconnect');
            await transport.setOffline(false);
          }
        } catch (error) {
          if (!transport.stats().closed) await transport.setOffline(true);
          throw error;
        }
      });
      transition = next.catch(() => {});
      return next;
    };
  }
  const close = context.close.bind(context);
  context.close = (options) => {
    closing ??= (async () => {
      await transition;
      try {
        await close(options);
      } finally {
        await transport?.close();
      }
      guard.verify();
    })();
    return closing;
  };
}
