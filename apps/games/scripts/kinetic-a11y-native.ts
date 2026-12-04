import type { Worker } from 'playwright';

type NativeWindow = { id: number; left: number; top: number; width: number; height: number; state: string };
type Chrome = {
  tabs: {
    query: (query: object) => Promise<{ id: number; windowId: number }[]>;
    getZoom: (id: number) => Promise<number>;
    setZoom: (id: number, factor: number) => Promise<void>;
  };
  windows: {
    get: (id: number) => Promise<NativeWindow>;
    update: (id: number, options: object) => Promise<NativeWindow>;
  };
};
export type NativeChange = { zoom?: 1 | 2 | 4; normalWindow?: boolean; windowState?: 'normal' | 'fullscreen' };

// Runs only inside the permission-free CI extension, never in an application document.
// Its persistent profile contains exactly one disposable test tab.
export async function nativeBrowserState(worker: Worker, change: NativeChange = {}) {
  return worker.evaluate(async (request) => {
    const chrome = (globalThis as unknown as { chrome: Chrome }).chrome;
    const tabs = await chrome.tabs.query({});
    if (tabs.length !== 1 || !Number.isInteger(tabs[0].id)) throw new Error('Expected exactly one isolated test tab');
    const { id, windowId } = tabs[0];
    if (request.zoom !== undefined) {
      if (![1, 2, 4].includes(request.zoom)) throw new Error('Unsupported acceptance zoom');
      await chrome.tabs.setZoom(id, request.zoom);
    }
    if (request.normalWindow) {
      await chrome.windows.update(windowId, { state: 'normal' });
      await chrome.windows.update(windowId, { left: 0, top: 0, width: 1280, height: 1024, focused: true });
    }
    if (request.windowState) {
      if (!['normal', 'fullscreen'].includes(request.windowState)) throw new Error('Unsupported native window state');
      await chrome.windows.update(windowId, { state: request.windowState });
    }
    return { zoom: await chrome.tabs.getZoom(id), window: await chrome.windows.get(windowId) };
  }, change);
}

export async function waitNativeWindow(worker: Worker, state: 'normal' | 'fullscreen') {
  const deadline = performance.now() + 5000;
  while (performance.now() < deadline) {
    const result = await nativeBrowserState(worker);
    if (result.window.state === state) return result;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('Native browser window did not become ' + state);
}
