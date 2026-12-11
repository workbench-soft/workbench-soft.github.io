import { partName as localPartName } from './part-name.ts';
import { h, render } from 'preact';
import { InspectionPanel } from '../components/kinetic/InspectionPanel.tsx';
import type { EditorState } from './state.ts';
import { inspectionState, currentInspection } from './inspection-state.ts';
import { syncInspection } from './inspection-subscription.ts';
import { inspectionChain } from './inspection-chain.ts';
import { inspectionCopy } from './inspection-copy.ts';

const rendered = new WeakMap<EditorState, string>();
export function updateInspection(s: EditorState) {
  const root = document.getElementById('inspection-panel');
  if (!root) return;
  const state = inspectionState(s);
  state.notify = () => updateInspection(s);
  if (!state.watching) {
    state.watching = true;
    document.addEventListener('visibilitychange', () => updateInspection(s));
  }
  syncInspection(s);
  const frame = currentInspection(s);
  const t = inspectionCopy();
  const message = !state.enabled
    ? t.off
    : !s.connected
      ? t.reconnect
      : !state.supported
        ? t.unsupported
        : !s.selected
          ? t.select
          : document.visibilityState === 'hidden'
            ? t.hidden
            : (state.message ?? (frame ? t.active : t.waiting));
  const model = {
    enabled: state.enabled,
    overlay: state.overlay,
    message,
    frame,
    chain: frame ? inspectionChain(s) : [],
    partName: partName(s, s.selected),
    contactNames: Object.fromEntries((frame?.observation?.contacts ?? []).map((c) => [c.id, partName(s, c.id)])),
  };
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(InspectionPanel, {
      model,
      onEnabled: (enabled) => {
        state.enabled = enabled;
        updateInspection(s);
        s.invalidate();
      },
      onOverlay: (overlay) => {
        state.overlay = overlay;
        updateInspection(s);
        s.invalidate();
      },
    }),
    root,
  );
}
function partName(s: EditorState, id: string) {
  const index = s.design.parts.findIndex((part) => part.id === id);
  return index < 0 ? inspectionCopy().removed : localPartName(s.design.parts[index].kind) + ' · ' + (index + 1);
}
