export type AutosaveRecord<E> = {
  id: string;
  name: string;
  updated: number;
  project: E;
  baseline: E;
  undo: E[];
  redo: E[];
};

export type EncodeState<S, E> = (state: S, pixels: Map<HTMLCanvasElement, number>) => Promise<E>;

// A checkpoint is immutable while asynchronous PNG compression is running.
export async function encodeAutosaveRecord<S, E>(
  context: { id: string; name: string; original: S },
  state: S,
  past: readonly S[],
  next: readonly S[],
  encode: EncodeState<S, E>,
): Promise<AutosaveRecord<E>> {
  const pixels = new Map<HTMLCanvasElement, number>();
  const project = await encode(state, pixels);
  const baseline = await encode(context.original, pixels);
  const undo: E[] = [];
  const redo: E[] = [];
  for (const entry of past) undo.push(await encode(entry, pixels));
  for (const entry of next) redo.push(await encode(entry, pixels));
  return { id: context.id, name: context.name, updated: Date.now(), project, baseline, undo, redo };
}
