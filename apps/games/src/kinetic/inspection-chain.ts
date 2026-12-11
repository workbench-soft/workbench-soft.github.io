import { PARTS } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { signalStatus } from './signal-model.ts';
import { markStop } from './inspection-stop.ts';
import { inspectionCopy } from './inspection-copy.ts';

export type InspectionNode = {
  id: string;
  label: string;
  depth: number;
  on: boolean;
  feeds?: string;
  feedsId?: string;
  reason: string;
  stop?: boolean;
};
export function inspectionChain(s: EditorState) {
  const parts = new Map(s.design.parts.map((part) => [part.id, part]));
  if (!parts.get(s.selected) || !PARTS[parts.get(s.selected)!.kind].signal) return [];
  const incoming = new Map<string, string[]>();
  for (const link of s.design.links)
    if (link.type === 'wire') {
      const inputs = incoming.get(link.to) ?? [];
      inputs.push(link.from);
      incoming.set(link.to, inputs);
    }
  const queue = [
    { id: s.selected, depth: 0, feeds: undefined as string | undefined, feedsId: undefined as string | undefined },
  ];
  const seen = new Set<string>(),
    nodes: InspectionNode[] = [];
  for (let i = 0; i < queue.length && nodes.length < 6; i++) {
    const node = queue[i],
      part = parts.get(node.id);
    if (!part || seen.has(node.id)) continue;
    seen.add(node.id);
    nodes.push({
      ...node,
      label: PARTS[part.kind].name,
      on: s.signals.has(node.id),
      reason: signalStatus({ design: s.design, signals: s.signals, selected: node.id }) ?? inspectionCopy().noSignal,
    });
    for (const from of incoming.get(node.id) ?? [])
      if (!seen.has(from))
        queue.push({ id: from, depth: node.depth + 1, feeds: PARTS[part.kind].name, feedsId: node.id });
  }
  return markStop(nodes);
}
