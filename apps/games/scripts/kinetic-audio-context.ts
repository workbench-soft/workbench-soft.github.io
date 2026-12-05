import type { Browser, BrowserContext } from 'playwright';
import { blockAudioTelemetry } from './kinetic-audio-privacy.ts';
import { audioTransport, type AudioTransport } from './kinetic-audio-transport.ts';
import { controlAudioContext } from './kinetic-audio-context-lifecycle.ts';

const transports = new WeakMap<BrowserContext, AudioTransport>();
export const audioTransportStats = (context: BrowserContext) => transports.get(context)?.stats();

export function configureAudioContexts(browser: Browser, origin: string, localTLS: boolean) {
  const contexts = new Set<BrowserContext>();
  const createContext = browser.newContext.bind(browser);
  browser.newContext = async (options = {}) => {
    const transport = browser.browserType().name() === 'firefox' ? await audioTransport(origin) : undefined;
    let context: BrowserContext | undefined;
    try {
      context = await createContext({
        ...options,
        ignoreHTTPSErrors: localTLS,
        proxy: transport?.proxy ?? options.proxy,
      });
      if (transport) transports.set(context, transport);
      const guard = await blockAudioTelemetry(context, origin);
      controlAudioContext(context, guard, transport);
      if (options.offline) await context.setOffline(true);
      contexts.add(context);
      return context;
    } catch (error) {
      try {
        await context?.close();
      } finally {
        await transport?.close();
      }
      throw error;
    }
  };
  const close = browser.close.bind(browser);
  browser.close = async (options) => {
    let failure: unknown;
    try {
      const results = await Promise.allSettled([...contexts].map((context) => context.close(options)));
      failure = results.find((result) => result.status === 'rejected')?.reason;
    } finally {
      await close(options);
    }
    if (failure) throw failure;
  };
}
