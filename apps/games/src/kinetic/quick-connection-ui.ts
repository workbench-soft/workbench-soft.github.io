import { editNoticeCopy } from './edit-notice-copy.ts';
import { h, render } from 'preact';
import { QuickConnection } from '../components/kinetic/QuickConnection.tsx';
import type { EditorState } from './state.ts';
import { quickConnectionModel } from './quick-connection-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels, revealPanel } from './panel-ui.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { updateFeedback } from './feedback-ui.ts';
import { el } from './dom.ts';
import { fitWorkbench } from './fit-workbench.ts';

const rendered = new WeakMap<EditorState, string>();
const currentModel = (s: EditorState) => quickConnectionModel(s, readSaveStatus(s));

export function updateQuickConnection(s: EditorState) {
  const model = currentModel(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const root = el('quick-connection');
  const restore = !model.visible && root.contains(document.activeElement);
  render(
    model.visible
      ? h(QuickConnection, {
          model,
          onAction: (keyboard) => {
            const current = currentModel(s);
            if (!current.visible) return;
            if (current.reason) return updateFeedback('notice', current.reason);
            setTool(s, current.active ? 'select' : 'link');
            if (keyboard && !current.active) {
              revealPanel('inspector');
              openContainingDetails(el('connect-action'));
              openContainingDetails(el('part-picker'));
              el('part-picker').focus();
              updateFeedback('notice', editNoticeCopy().connectHint);
            } else if (!keyboard) {
              if (current.active) closeCompactPanels(true);
              else fitWorkbench(s, false, true);
              s.board.focus({ preventScroll: true });
              if (!current.active)
                updateFeedback(
                  'notice',
                  'Click or tap two compatible parts. Use Inspector → Connections for precise ports.',
                );
            }
          },
        })
      : null,
    root,
  );
  if (restore) s.board.focus({ preventScroll: true });
}
