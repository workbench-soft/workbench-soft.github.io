// Generated from src/paint/engine/project-history-loader.ts. Do not edit directly.
export async function loadProjectHistory(file, draftId, ports) {
  if (file && file.size > (ports.maxFileBytes ?? 200 * 1024 * 1024)) throw Error('Project is too large.');
  const record = draftId ? await ports.readDraft(draftId) : null;
  const project = draftId ? record?.project : JSON.parse(await file.text());
  const pixels = new Map();
  const current = await ports.decode(project, draftId, pixels);
  const baseline = record?.baseline ? await ports.decode(record.baseline, draftId, pixels) : current;
  const past = [];
  const next = [];
  for (const entry of (record?.undo || []).slice(-25)) past.push(await ports.decode(entry, draftId, pixels));
  for (const entry of (record?.redo || []).slice(-25)) next.push(await ports.decode(entry, draftId, pixels));
  return { record, current, baseline, past, next };
}
