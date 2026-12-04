// Generated from src/paint/engine/autosave-record.ts. Do not edit directly.
export async function encodeAutosaveRecord(context, state, past, next, encode) {
  const pixels = new Map();
  const project = await encode(state, pixels);
  const baseline = await encode(context.original, pixels);
  const undo = [];
  const redo = [];
  for (const entry of past) undo.push(await encode(entry, pixels));
  for (const entry of next) redo.push(await encode(entry, pixels));
  return { id: context.id, name: context.name, updated: Date.now(), project, baseline, undo, redo };
}
