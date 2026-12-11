import { h, render } from 'preact';
import { PartSuggestions } from '../components/kinetic/PartSuggestions.tsx';
import type { EditorState } from './state.ts';
import { partSuggestions } from './part-suggestion-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { submitPartConnection } from './connection-actions.ts';
import { inspector, setTool } from './inspector.ts';
import { place } from './placement-action.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { suggestedLinkMatches } from './part-suggestion-rules.ts';
import { keepSuggestionClearance } from './part-suggestion-clearance.ts';

const rendered = new WeakMap<EditorState, string>();

export function updatePartSuggestions(s: EditorState) {
  if (typeof document === 'undefined') return;
  const root = document.getElementById('part-suggestions');
  if (!root) return;
  keepSuggestionClearance(root);
  const model = partSuggestions(s, readSaveStatus(s));
  const key = JSON.stringify(model ?? null);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const focused = document.activeElement;
  render(
    model
      ? h(PartSuggestions, {
          model,
          onAction: (option) => {
            if (s.drag) return;
            const current = partSuggestions(s, readSaveStatus(s));
            if (current?.source !== model.source || current.channel !== model.channel) return;
            const next = current.options.find(
              (item) =>
                item.action === option.action &&
                (item.action === 'connect' && option.action === 'connect'
                  ? item.target === option.target
                  : item.kind === option.kind),
            );
            if (next?.action === 'add') {
              closeCompactPanels(true);
              setTool(s, 'select', next.kind);
              place(s, next.point.x, next.point.y, undefined, true);
            } else if (next?.action === 'connect') {
              const candidate = portCandidate(s.design, s.level, current.source, next.target);
              if (candidate && suggestedLinkMatches(current.channel, candidate.link.type)) {
                if (submitPartConnection(s, candidate.link)) inspector(s);
              }
            }
          },
        })
      : null,
    root,
  );
  if (focused && !focused.isConnected) s.board.focus({ preventScroll: true });
}
