import { h, render } from 'preact';
import { ShortcutSettings } from '../components/kinetic/ShortcutSettings.tsx';
import { browserStorage } from './library-preferences.ts';
import { readShortcuts, saveShortcuts } from './shortcut-preferences.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { nudge, rotate } from './actions.ts';
import { inspector, setTool } from './inspector.ts';
import { simulationAction } from './transport-ui.ts';
import { performPartAction } from './part-actions-ui.ts';
import { cancelPointers } from './pointer-edit.ts';
import { replaceSelection } from './selection-state.ts';
import { locked } from '../shared/machine-levels.ts';
import { historyShortcut } from './history-shortcuts.ts';
import { performHistoryAction } from './history-ui.ts';
import { selectionShortcut } from './selection-shortcuts.ts';
import { performSelectionAction } from './selection-actions.ts';
import { rotatePlacement } from './placement-ui.ts';

export function bindShortcuts(s: EditorState) {
  const mount = el('shortcut-settings');
  let enabled = readShortcuts(browserStorage());
  const update = () =>
    render(
      h(ShortcutSettings, {
        enabled,
        onChange: (value) => {
          enabled = value;
          saveShortcuts(browserStorage(), enabled);
          update();
        },
      }),
      mount,
    );
  update();
  s.board.addEventListener('keydown', (e) => {
    if (e.target !== s.board) return;
    const selection = selectionShortcut(e, enabled);
    if (selection) {
      e.preventDefault();
      if (!e.repeat) void performSelectionAction(s, selection);
      return;
    }
    const history = historyShortcut(e, enabled);
    if (history) {
      e.preventDefault();
      if (!e.repeat) performHistoryAction(s, history);
      return;
    }
    if (
      enabled &&
      !e.defaultPrevented &&
      !e.isComposing &&
      (e.metaKey || e.ctrlKey) &&
      !e.altKey &&
      e.key.toLowerCase() === 'a'
    ) {
      e.preventDefault();
      cancelPointers(s);
      s.firstLink = '';
      replaceSelection(
        s,
        s.design.parts.filter((part) => !locked(part.id)).map((part) => part.id),
      );
      inspector(s);
      return;
    }
    if (!enabled || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (e.repeat) return;
      const delta = e.shiftKey ? 1 : 10;
      nudge(
        s,
        e.key === 'ArrowLeft' ? -delta : e.key === 'ArrowRight' ? delta : 0,
        e.key === 'ArrowUp' ? -delta : e.key === 'ArrowDown' ? delta : 0,
      );
    } else if (e.key === 'Enter' && s.placement) {
      e.preventDefault();
      if (!e.repeat) performPartAction(s, 'place');
    } else if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) simulationAction(s, s.running ? 'pause' : 'play');
    } else if (e.key.toLowerCase() === 'v' || e.key === 'Escape') setTool(s, 'select');
    else if (e.key.toLowerCase() === 'h') setTool(s, 'pan');
    else if (e.key.toLowerCase() === 'r' && !e.repeat) {
      if (s.placement) rotatePlacement(s, e.shiftKey ? -1 : 1);
      else rotate(s, e.shiftKey ? -1 : 1);
    }
  });
}
