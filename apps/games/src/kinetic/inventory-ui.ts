import { h, render } from 'preact';
import { PartsGrid } from '../components/kinetic/PartsGrid.tsx';
import type { Kind } from '../shared/machine.ts';
import { el } from './dom.ts';
import { libraryRows } from './library-model.ts';
import { chooseLevel } from './actions.ts';
import { placementEditReason } from './placement-readiness.ts';
import { readSaveStatus } from './save-status-state.ts';
import { starterUsesBasics } from './starter-hint.ts';
import { repeatPlacement, setRepeatPlacement } from './placement-mode.ts';
import { updatePlacement } from './placement-ui.ts';
import type { EditorState } from './state.ts';

const rendered = new WeakMap<EditorState, string>();
const handlers = new WeakMap<EditorState, (kind: Kind) => void>();
const reasonFor = (s: EditorState) => placementEditReason(s, readSaveStatus(s));

export function updateInventory(s: EditorState, onSelect: (kind: Kind) => void) {
  handlers.set(s, onSelect);
  refreshInventory(s);
}

export function refreshInventory(s: EditorState) {
  const onSelect = handlers.get(s);
  if (!onSelect) return;
  const rows = libraryRows(s.design.parts, s.level);
  const reason = reasonFor(s);
  const repeat = repeatPlacement(s);
  const key = JSON.stringify([rows, reason, s.placement, s.level, repeat]);
  if (rendered.get(s) === key) return;
  render(
    h(PartsGrid, {
      room: s.room,
      sandbox: s.level === -1,
      preferBasics: starterUsesBasics(s),
      repeat,
      onRepeat: (value) => {
        if (s.level !== -1) return;
        setRepeatPlacement(s, value);
        refreshInventory(s);
        updatePlacement(s);
      },
      rows,
      canEdit: !reason,
      reason,
      selected: s.placement,
      onSelect: (kind) => {
        if (!reasonFor(s)) onSelect(kind);
      },
      onFreeWorkshop: () => {
        if (!reasonFor(s)) chooseLevel(s, -1);
      },
    }),
    el('parts-library'),
  );
  rendered.set(s, key);
}
