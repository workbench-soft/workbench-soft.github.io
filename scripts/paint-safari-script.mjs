const chunkSize = 8192;
let nextTransfer = 0;

// Keep each WebDriver message within the same byte budget for any canvas or locale.
function asciiJson(value) {
  return JSON.stringify(value).replace(
    /[^\x20-\x7e]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

const append = `const [id, chunk] = arguments;
  const transfers = globalThis.paintWebDriverTransfers ??= new Map();
  transfers.set(id, (transfers.get(id) ?? '') + chunk);`;

const take = `const [id, offset, size] = arguments;
  const transfers = globalThis.paintWebDriverTransfers;
  const text = transfers.get(id);
  if (offset + size >= text.length) transfers.delete(id);
  return text.slice(offset, offset + size);`;

/** Runs a function in the page and transfers large inputs and results in bounded messages. */
export async function callPage(session, work, args = []) {
  const id = ++nextTransfer;
  const input = asciiJson(args);
  const staged = input.length > chunkSize;
  const sync = (script, ...args) => session.post('/execute/sync', { script, args });
  const script = `const [id, inline, size] = arguments;
    const done = arguments[arguments.length - 1];
    const transfers = globalThis.paintWebDriverTransfers ??= new Map();
    const input = inline ?? transfers.get(id);
    transfers.delete(id);
    const encode = ${asciiJson};
    const reply = (text) => {
      if (text.length > size) transfers.set(id, text);
      done([text.length, text.slice(0, size)]);
    };
    (async () => encode({ value: await (${work})(...JSON.parse(input)) }))().then(
      reply,
      (error) => reply(encode({ error: String(error) + ' ' + (error?.stack ?? '') })),
    );`;
  try {
    if (staged) {
      for (let offset = 0; offset < input.length; offset += chunkSize)
        await sync(append, id, input.slice(offset, offset + chunkSize));
    }
    const [length, first] = await session.post('/execute/async', {
      script,
      args: [id, staged ? null : input, chunkSize],
    });
    const chunks = [first];
    for (let offset = first.length; offset < length; offset += chunkSize)
      chunks.push(await sync(take, id, offset, chunkSize));
    const { value, error } = JSON.parse(chunks.join(''));
    if (error) throw new Error(error);
    return value;
  } catch (error) {
    await sync('globalThis.paintWebDriverTransfers?.delete(arguments[0]);', id).catch(() => {});
    throw error;
  }
}
