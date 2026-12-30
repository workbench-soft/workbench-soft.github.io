import { setTimeout as delay } from 'node:timers/promises';

export { callPage } from './paint-safari-script.mjs';

/** One WebDriver session. Commands go out one by one, in the order the check asks for them. */
export async function openSession(server, capabilities) {
  let queue = Promise.resolve();
  let disconnected;
  const send = (method, path, body) => {
    const run = async () => {
      if (disconnected) throw disconnected;
      const [response, { value }] = await fetch(server + path, {
        method,
        signal: AbortSignal.timeout(135_000),
        headers: { 'content-type': 'application/json' },
        body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      })
        .then(async (response) => [response, await response.json()])
        .catch((cause) => {
          const command = path.replace(/^\/session\/[^/]+/, '/session');
          const failure = new Error(`${method} ${command}: ${cause.message}`, { cause });
          // A lost reply leaves the established browser's state unknown.
          if (path !== '/session') disconnected = failure;
          throw failure;
        });
      if (response.ok) return value;
      throw new Error(`${path.split('/').slice(3).join('/')}: ${value?.error}. ${value?.message}`);
    };
    const result = queue.then(run);
    queue = result.catch(() => {});
    return result;
  };
  const created = await start(() => send('POST', '/session', { capabilities: { alwaysMatch: capabilities } }));
  const base = `/session/${created.sessionId}`;
  await send('POST', base + '/timeouts', { script: 120_000, pageLoad: 120_000 });
  return {
    capabilities: created.capabilities,
    get: (path) => send('GET', base + path),
    post: (path, body) => send('POST', base + path, body),
    close: (path = '') => send('DELETE', base + path),
  };
}

/** The simulator can take minutes to answer the first time. */
async function start(create, tries = 8) {
  for (let turn = 1; ; turn++) {
    try {
      return await create();
    } catch (error) {
      if (turn === tries) throw error;
      console.log(`The browser did not start, try ${turn}: ${error.message}`);
      await delay(10_000);
    }
  }
}
