import type { BrowserContext } from 'playwright';
import { audioPrivacyRouting, audioTelemetryRoute, type AudioPrivacyGuard } from './kinetic-audio-privacy-routing.ts';

export { audioTelemetryRoute };
const guards = new WeakMap<BrowserContext, AudioPrivacyGuard>();
export const audioPrivacyStats = (context: BrowserContext) => guards.get(context)?.stats();

export function audioPrivacyPolicy(origin: string) {
  const websocket = origin.replace(/^http/, 'ws');
  return (
    "script-src 'self' 'unsafe-inline'; connect-src " +
    [origin + '/games/', websocket + '/games/', origin + '/api/kinetic/campaign-hint'].join(' ')
  );
}

export function installAudioPrivacyPolicy(context: BrowserContext, origin: string) {
  return context.addInitScript(
    ({ policy, telemetry }) => {
      document.addEventListener('securitypolicyviolation', (event) => {
        if (!new RegExp(telemetry).test(event.blockedURI) || !document.documentElement) return;
        const data = document.documentElement.dataset;
        data.audioTelemetryBlocked = String(Number(data.audioTelemetryBlocked ?? 0) + 1);
      });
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
    },
    { policy: audioPrivacyPolicy(origin), telemetry: audioTelemetryRoute.source },
  );
}

export async function blockAudioTelemetry(context: BrowserContext, origin: string) {
  const guard = await audioPrivacyRouting(context);
  guards.set(context, guard);
  await installAudioPrivacyPolicy(context, origin);
  return guard;
}
