import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import type { PlacementModel } from './placement-ui.ts';
import { el } from './dom.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';
import { placeAtCentre } from './placement-action.ts';
import { starterBuildNext } from './starter-build.ts';
import { starterBuildCopy } from './starter-build-copy.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { rememberRampSuggestion } from './starter-ramp-placement.ts';
import { updatePlacement } from './placement-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateQuickPlacement(s: EditorState, model: PlacementModel, context: string) {
  const next = model.name ? undefined : starterBuildNext(s, readSaveStatus(s));
  const key = JSON.stringify([
    model.name,
    model.canPlace,
    model.canPlace ? '' : model.status,
    context,
    next,
    model.suggested,
  ]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const copy = libraryEntryCopy();
  const title = model.suggested ? starterBuildCopy().addRamp : copy.placeTitle;
  render(
    model.name
      ? h(
          'button',
          {
            id: 'quick-place',
            type: 'button',
            class: 'primary',
            lang: copy.lang,
            'aria-label': model.suggested ? title : copy.place + ': ' + model.name + ' — ' + title,
            'data-suggested': model.suggested,
            title: model.canPlace ? title : model.status,
            disabled: !model.canPlace,
            onClick: () => {
              if (placeAtCentre(s, context, model.suggested)) s.board.focus({ preventScroll: true });
            },
          },
          copy.place,
        )
      : next
        ? starterButton(s, next)
        : null,
    el('quick-placement'),
  );
}

function starterButton(s: EditorState, next: NonNullable<ReturnType<typeof starterBuildNext>>) {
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
    '＋ ' + copy[next.kind],
  );
}
