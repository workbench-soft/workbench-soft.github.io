const quantile = (values, share) => {
  const sorted = [...values].sort((a, b) => a - b);
  return Number(sorted[Math.max(0, Math.ceil(sorted.length * share) - 1)].toFixed(2));
};
const measure = (values) => ({ n: values.length, median: quantile(values, 0.5), p95: quantile(values, 0.95) });

export function summarizeSession({ rounds, edits, sessionMs, reopenMs, export: saved }) {
  const tools = {};
  for (const tool of Object.keys(rounds[0].timings)) {
    const all = (key) => rounds.flatMap(({ timings }) => timings[tool][key]);
    tools[tool] = { down: measure(all('down')), up: measure(all('up')) };
    if (all('frames').length) tools[tool].frame = measure(all('frames'));
  }
  const third = Math.max(1, Math.floor(rounds.length / 3));
  const frames = (part) => part.flatMap(({ timings }) => Object.values(timings).flatMap((tool) => tool.frames));
  const memory = rounds.map((round) => round.memory);
  return {
    edits,
    sessionMs,
    reopenMs,
    ...saved,
    tools,
    liquifyOpen: measure(rounds.map(({ liquify }) => liquify.openMs)),
    liquifyApply: measure(rounds.map(({ liquify }) => liquify.applyMs)),
    firstFrames: measure(frames(rounds.slice(0, third))),
    lastFrames: measure(frames(rounds.slice(-third))),
    pssMB: memory.map(({ pssBytes }) => pssBytes && Math.round(pssBytes / 1e6)),
    heapMB: memory.map(({ heap }) => Number((heap.usedSize / 1e6).toFixed(2))),
    nodes: memory.map(({ dom }) => dom.nodes),
    listeners: memory.map(({ dom }) => dom.jsEventListeners),
  };
}
