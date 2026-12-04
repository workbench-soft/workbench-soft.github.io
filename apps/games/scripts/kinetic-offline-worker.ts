export function offlineWorker(version: string, assets: string[]) {
  return `const VERSION = ${JSON.stringify(version)};
const CACHE = 'kinetic-offline-' + VERSION;
const FILES = ${JSON.stringify(assets)};
const PAGE = '/games/kinetic/';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    try {
      for (const file of FILES) {
        const response = await fetch(file, { credentials: 'omit', cache: 'reload' });
        if (!response.ok || response.redirected) throw Error('Offline file unavailable');
        if (file === PAGE && !(await response.clone().text()).includes('name="kinetic-offline-build" content="' + VERSION + '"')) throw Error('Offline build changed');
        await cache.put(file, response);
      }
    } catch (error) { await caches.delete(CACHE); throw error; }
  }));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(async names => {
    await Promise.all(names.filter(name => name.startsWith('kinetic-offline-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  }));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && url.pathname === PAGE) {
    event.respondWith(fetch(request).catch(async () => {
      const page = await (await caches.open(CACHE)).match(PAGE);
      return page || Response.error();
    }));
  } else if (FILES.includes(url.pathname) && !url.search) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.pathname)) || fetch(request)));
  }
});
self.addEventListener('message', event => {
  if (event.data?.t !== 'kinetic-offline-status') return;
  event.waitUntil(caches.open(CACHE).then(async cache => {
    try {
      for (const file of FILES) {
        if (await cache.match(file)) continue;
        const response = await fetch(file, { credentials: 'omit', cache: 'reload' });
        if (!response.ok || response.redirected) throw Error('Offline file unavailable');
        if (file === PAGE && !(await response.clone().text()).includes('name="kinetic-offline-build" content="' + VERSION + '"')) throw Error('Offline build changed');
        await cache.put(file, response);
      }
    } catch { /* The message reports incomplete storage below. */ }
    const saved = await Promise.all(FILES.map(file => cache.match(file)));
    event.ports[0]?.postMessage({ ready: saved.every(Boolean), version: VERSION });
  }));
});
`;
}
