// Generated from src/paint/engine/project-history-loader.ts. Do not edit directly.
export async function loadProjectHistory(file, draftId, ports) {
  if (file && file.size > (ports.maxFileBytes ?? 200 * 1024 * 1024)) throw Error('Project is too large.');
  const record = draftId ? await ports.readDraft(draftId) : null;
  const project = draftId ? record?.project : JSON.parse(await file.text());
  const pixels = new Map();
  const current = await ports.decode(project, draftId, pixels);
  let damaged = false;
  const restore = async (entries) => {
    const states = [];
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
