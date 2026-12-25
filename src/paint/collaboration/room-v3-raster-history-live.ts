import type { DocumentV2Operation } from './document-v2-types';
import type { DocumentV3Snapshot } from './document-v3-read';
import type { RasterHistory, RasterHistoryChain, RasterHistoryPatch } from './room-v3-raster-history-types';

type Runs = RasterHistoryPatch['runs'];
const end = (run: Runs[number]) => run.start + run.rgba.byteLength / 4;

/** Runs are sorted and don't cross each other inside one patch. */
export function rasterPatchesOverlap(a: Runs, b: Runs) {
  let i = 0,
    j = 0;
  while (i < a.length && j < b.length) {
    if (end(a[i]!) <= b[j]!.start) i++;
    else if (end(b[j]!) <= a[i]!.start) j++;
    else return true;
  }
  return false;
}

/** A result counts with its whole rectangle, because its mask is not loaded here. */
function touches(operation: DocumentV2Operation, runs: Runs, width: number) {
  if (operation.kind === 'patch') return rasterPatchesOverlap(operation.patch.runs, runs);
  const { x, y, w, h } = operation.rect;
  return runs.some((run) => {
    for (let row = Math.max(y, Math.floor(run.start / width)); row < y + h && row * width < end(run); row++)
      if (run.start < row * width + x + w && end(run) > row * width + x) return true;
    return false;
  });
}

function liveChain(chain: RasterHistoryChain, snapshot: DocumentV3Snapshot, memberId: string) {
  const operations = snapshot.raster.operations.filter((op) => op.layerId === chain.layerId);
  const { width } = snapshot.raster.header;
  const lost: { runs: Runs; applied: boolean; index: number }[] = [];
  const blocked = new Set<string>();
  const block = (index: number) => {
    const step = chain.steps[index]!;
    blocked.add(step.id);
    lost.push({ runs: step.before.runs, applied: index < chain.cursor, index });
  };
  for (const [index, step] of chain.steps.entries()) {
    const position = operations.findIndex((op) => op.id === step.id);
    const later = operations.slice(position + 1).filter((op) => op.author !== memberId);
    if (later.some((op) => touches(op, step.before.runs, width))) block(index);
  }
  // An applied step sits under each newer applied one. An undone step needs
  // each older undone one first. So a lost step takes those neighbors with it.
  const spread = (index: number, applied: boolean) => {
    const { id, before } = chain.steps[index]!;
    const needs = (other: (typeof lost)[number]) =>
      other.applied === applied && (applied ? other.index > index : other.index < index);
    if (!blocked.has(id) && lost.some((other) => needs(other) && rasterPatchesOverlap(other.runs, before.runs)))
      block(index);
  };
  for (let index = chain.cursor - 1; index >= 0; index--) spread(index, true);
  for (let index = chain.cursor; index < chain.steps.length; index++) spread(index, false);
  if (!blocked.size) return chain;
  const keep = (step: RasterHistoryChain['steps'][number]) => !blocked.has(step.id);
  const steps = chain.steps.filter(keep);
  return { ...chain, steps, cursor: chain.steps.slice(0, chain.cursor).filter(keep).length };
}

/** Drops each step whose pixels a peer has touched since. What stays is still one ordered chain. */
export function liveRasterHistory(history: RasterHistory, snapshot: DocumentV3Snapshot, memberId: string) {
  const chains = history.chains.map((chain) => liveChain(chain, snapshot, memberId));
  return { ...history, chains: chains.filter((chain) => chain.steps.length) };
}
