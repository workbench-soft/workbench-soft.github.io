import { h } from 'preact';
import type { EditorState } from './state.ts';
import { starterBuildNext } from './starter-build.ts';
import { starterBuildCopy } from './starter-build-copy.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { rememberRampSuggestion } from './starter-ramp-placement.ts';
import { updatePlacement } from './placement-ui.ts';

export function starterButton(s: EditorState, next: NonNullable<ReturnType<typeof starterBuildNext>>) {
  const copy = starterBuildCopy();
  const name = next.kind === 'ball' ? copy.addBall : copy.addRamp;
  return h(
    'button',
    {
      id: 'quick-starter-part',
      type: 'button',
      lang: copy.lang,
      'data-starter-kind': next.kind,
      'aria-label': name,
      title: next.reason || name,
      disabled: !!next.reason,
      onClick: () => {
        const current = starterBuildNext(s, readSaveStatus(s));
        if (!current || current.kind !== next.kind || current.reason) return;
        setTool(s, 'select', current.kind);
        closeCompactPanels(true);
        if (current.kind === 'ramp') {
          rememberRampSuggestion(s);
          updatePlacement(s);
          s.invalidate();
        }
        s.board.focus({ preventScroll: true });
      },
    },
    h('span', { class: 'quick-place-label' }, '＋ ' + copy[next.kind]),
    h('span', { class: 'quick-place-icon', 'aria-hidden': true }, '＋'),
  );
}
