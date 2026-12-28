import { setTimeout as delay } from 'node:timers/promises';

/** One WebDriver session. Commands go out one by one, in the order the check asks for them. */
export async function openSession(server, capabilities) {
  let queue = Promise.resolve();
  const send = (method, path, body) => {
    const run = async () => {
      const response = await fetch(server + path, {
        method,
        signal: AbortSignal.timeout(135_000),
        headers: { 'content-type': 'application/json' },
        body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      });
      const { value } = await response.json();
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

/** Runs a function in the page. The answer travels as JSON, and an error keeps its stack. */
export async function callPage(session, work, args = []) {
  const script = `const done = arguments[arguments.length - 1];
    (async () => JSON.stringify({ value: await (${work})(...arguments[0]) }))().then(
      done,
      (error) => done(JSON.stringify({ error: String(error) + ' ' + (error?.stack ?? '') })),
    );`;
  // WebDriver serializes the argument list. A second JSON string can be truncated by Safari.
  const { value, error } = JSON.parse(await session.post('/execute/async', { script, args: [args] }));
  if (error) throw new Error(error);
  return value;
}
