type FilePort = { size: number; text(): Promise<string> };
type Draft<P> = { project: P; baseline?: P; undo?: P[]; redo?: P[]; name?: string };
type Ports<P, S, I, C, K> = {
  maxFileBytes?: number;
  readDraft(id: I): Promise<Draft<P> | null | undefined>;
  decode(project: P | undefined, draftId: I | null, pixels: Map<K, C>): Promise<S>;
};

export async function loadProjectHistory<P, S, I, C, K = number>(
  file: FilePort | null,
  draftId: I | null,
  ports: Ports<P, S, I, C, K>,
) {
  if (file && file.size > (ports.maxFileBytes ?? 200 * 1024 * 1024)) throw Error('Project is too large.');
  const record = draftId ? await ports.readDraft(draftId) : null;
  const project: P | undefined = draftId ? record?.project : JSON.parse(await file!.text());
  const pixels = new Map<K, C>();
  const current = await ports.decode(project, draftId, pixels);
  // The current artwork is intact here. An unreadable older step must not lock it away.
  let damaged = false;
  const restore = async (entries: readonly P[]) => {
    const states: S[] = [];
    for (const entry of entries) {
      try {
        states.push(await ports.decode(entry, draftId, pixels));
      } catch {
        damaged = true;
      }
    }
    return states;
  };
  const [baseline = current] = await restore(record?.baseline ? [record.baseline] : []);
  const past = await restore((record?.undo || []).slice(-25));
  const next = await restore((record?.redo || []).slice(-25));
  return { record, current, baseline, past, next, damaged };
}
