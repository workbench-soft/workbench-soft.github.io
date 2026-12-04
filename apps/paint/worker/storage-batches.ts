type Storage = DurableObjectStorage | DurableObjectTransaction;
export async function putValues(storage: Storage, values: Record<string, unknown>) {
  const entries = Object.entries(values);
  for (let i = 0; i < entries.length; i += 128) await storage.put(Object.fromEntries(entries.slice(i, i + 128)));
}
export async function deleteValues(storage: Storage, keys: string[]) {
  for (let i = 0; i < keys.length; i += 128) await storage.delete(keys.slice(i, i + 128));
}
export async function deletePrefix(storage: Storage, prefix: string) {
  while (true) {
    const values = await storage.list({ prefix, limit: 128 });
    if (!values.size) break;
    await storage.delete([...values.keys()]);
  }
}
