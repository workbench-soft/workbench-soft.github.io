import { h, render } from 'preact';
import { EmptyBoardHint } from '../components/kinetic/EmptyBoardHint.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { revealPanel } from './panel-ui.ts';
import { starterHintActive } from './starter-hint.ts';
import { kineticLang } from './i18n/lang.ts';

type Board = Pick<EditorState, 'connected' | 'running' | 'phase'> & { parts: number; starter: boolean };

export function emptyBoardHintVisible(b: Board) {
  return b.connected && !b.running && b.phase === 'edit' && b.parts === 0 && !b.starter;
}

const dismissed = new WeakSet<EditorState>();
const shown = new WeakMap<EditorState, boolean>();

export function updateEmptyBoardHint(s: EditorState) {
  const mount = document.getElementById('empty-board-hint-panel');
  if (!mount) return;
  const visible =
    !dismissed.has(s) &&
    emptyBoardHintVisible({
      connected: s.connected,
      running: s.running,
      phase: s.phase,
      parts: s.design.parts.length,
      starter: starterHintActive(s),
    });
  if (shown.get(s) === visible) return;
  shown.set(s, visible);
  if (!visible) {
    render(null, mount);
    return;
  }
  render(
    h(EmptyBoardHint, {
      language: kineticLang(),
      onOpen: () => {
        revealPanel('library');
        el('library-title').focus({ preventScroll: true });
      },
      onDismiss: () => {
        const restore = mount.contains(document.activeElement);
        dismissed.add(s);
        updateEmptyBoardHint(s);
        if (restore) s.board.focus({ preventScroll: true });
      },
    }),
    mount,
  );
}
