import type { BrowserContext } from 'playwright';

export const audioTelemetryRoute =
  /^https?:\/\/(?:[^/]*\.)?cloudflareinsights\.com(?:\/|$)|^https?:\/\/[^/]+\/cdn-cgi\/rum(?:[/?]|$)/;

export async function blockAudioTelemetry(context: BrowserContext) {
  await context.addInitScript(() => {
    const websocket = /^https?:$/.test(location.protocol) ? location.origin.replace(/^http/, 'ws') : '';
    const policy = "script-src 'self' 'unsafe-inline'; connect-src 'self' " + websocket;
    const install = () => {
      if (!document.head) return false;
      const meta = document.createElement('meta');
      meta.httpEquiv = 'Content-Security-Policy';
      meta.content = policy;
      meta.dataset.audioTestPrivacy = 'true';
      document.head.prepend(meta);
      return true;
    };
    if (install()) return;
    const observer = new MutationObserver(() => {
      if (install()) observer.disconnect();
    });
    observer.observe(document, { childList: true, subtree: true });
  });
}
