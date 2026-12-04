import type { Browser, BrowserContext } from 'playwright';
import { blockAudioTelemetry } from './kinetic-audio-privacy.ts';
import { audioTransport, type AudioTransport } from './kinetic-audio-transport.ts';

const transports = new WeakMap<BrowserContext, AudioTransport>();
export const audioTransportStats = (context: BrowserContext) => transports.get(context)?.stats();

function controlTransport(context: BrowserContext, transport: AudioTransport) {
  transports.set(context, transport);
  const setOffline = context.setOffline.bind(context);
  context.setOffline = async (offline) => {
    if (offline) await transport.setOffline(true);
    await setOffline(offline);
    if (!offline) await transport.setOffline(false);
  };
  const close = context.close.bind(context);
  context.close = async (options) => {
    try {
      await close(options);
    } finally {
      await transport.close();
    }
  };
}

export function configureAudioContexts(browser: Browser, origin: string, localTLS: boolean) {
  const active = new Set<AudioTransport>();
  const createContext = browser.newContext.bind(browser);
  browser.newContext = async (options = {}) => {
    const transport = browser.browserType().name() === 'firefox' ? await audioTransport(origin) : undefined;
    if (transport) active.add(transport);
    try {
      const context = await createContext({
        ...options,
        ignoreHTTPSErrors: localTLS,
        proxy: transport?.proxy ?? options.proxy,
      });
      if (transport) controlTransport(context, transport);
      await blockAudioTelemetry(context);
      return context;
    } catch (error) {
      await transport?.close();
      throw error;
    }
  };
  const close = browser.close.bind(browser);
  browser.close = async (options) => {
    try {
      await close(options);
    } finally {
      await Promise.all([...active].map((transport) => transport.close()));
    }
  };
}
