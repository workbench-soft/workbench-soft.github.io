import { h, render } from 'preact';
import { StarterHint } from '../components/kinetic/StarterHint.tsx';
import type { EditorState } from './state.ts';
import { privateRoom } from './room-address.ts';
import { el } from './dom.ts';
import { revealPanel } from './panel-ui.ts';
import { placementEditReason } from './placement-readiness.ts';
import { readSaveStatus } from './save-status-state.ts';
import { starterHintModel, type StarterChoice } from './starter-hint-model.ts';
import type { transportModel } from './transport-model.ts';
import { setRepeatPlacement } from './placement-mode.ts';
import { rememberBlankWorkshop, isBlankWorkshop, enableStarterBuild } from './starter-build.ts';
import { updatePlacement } from './placement-ui.ts';
import { kineticLang } from './i18n/lang.ts';

const active = new WeakMap<EditorState, { example: StarterChoice; key: string }>();

export const starterUsesBasics = isBlankWorkshop;
export const starterHintActive = (s: EditorState) => active.has(s);

export function sampleFromHash(hash: string): StarterChoice | undefined {
  const match = /^#sample-(gravity|chain|circuit|blank)$/.exec(hash);
  return match?.[1] as StarterChoice | undefined;
}

export function bindStarterHint(s: EditorState) {
  const example = sampleFromHash(location.hash);
  if (!example || !privateRoom(s.room)) return;
  history.replaceState(null, '', location.pathname + location.search);
  active.set(s, { example, key: '' });
  if (example === 'blank') {
    rememberBlankWorkshop(s);
    setRepeatPlacement(s, false);
  }
}

export function updateStarterHint(s: EditorState, transport: ReturnType<typeof transportModel>, run: () => void) {
  const entry = active.get(s);
  if (!entry) return;
  const mount = el('starter-hint-panel');
  const close = () => {
    if (active.get(s) !== entry) return;
    const restore = mount.contains(document.activeElement);
    active.delete(s);
    render(null, mount);
    if (entry.example === 'blank') {
      enableStarterBuild(s);
      updatePlacement(s);
    }
    if (restore) s.board.focus({ preventScroll: true });
  };
  const editReason = () => placementEditReason(s, readSaveStatus(s));
  const model = starterHintModel(entry.example, transport, entry.example === 'blank' ? editReason() : '');
  if (model.finished) {
    close();
    return;
  }
  const key = JSON.stringify(model);
  if (entry.key === key) return;
  entry.key = key;
  const actionFocused = document.activeElement?.id === 'starter-action';
  render(
    h(StarterHint, {
      example: entry.example,
      language: kineticLang(),
      model,
      onDismiss: close,
      onAction: () => {
        if (active.get(s) !== entry || !model.ready) return;
        if (!model.blank) run();
        else if (!editReason()) {
          close();
          revealPanel('library');
          el('library-title').focus({ preventScroll: true });
        }
      },
    }),
    mount,
  );
  if (actionFocused && !model.ready) el('starter-dismiss').focus({ preventScroll: true });
}
