import { partName as localPartName } from './part-name.ts';
import { h, render } from 'preact';
import { InspectionPanel } from '../components/kinetic/InspectionPanel.tsx';
import type { EditorState } from './state.ts';
import { inspectionState, currentInspection } from './inspection-state.ts';
import { syncInspection } from './inspection-subscription.ts';
import { inspectionChain } from './inspection-chain.ts';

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
  const message = !state.enabled
    ? 'Off. Enable to inspect actual physics without changing your machine.'
    : !s.connected
      ? 'Reconnect to resume live inspection.'
      : !state.supported
        ? 'Live inspection is unavailable in this room. Reconnect to check support.'
        : !s.selected
          ? 'Select a part to inspect its motion, contacts and signal.'
          : document.visibilityState === 'hidden'
            ? 'Inspection pauses while this page is hidden.'
            : (state.message ??
              (frame
                ? 'Live inspection active. Readings update up to four times per second.'
                : 'Waiting for the selected part’s current simulation state…'));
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
  return index < 0 ? 'Removed part' : localPartName(s.design.parts[index].kind) + ' · ' + (index + 1);
}
