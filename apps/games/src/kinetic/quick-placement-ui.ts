import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import type { PlacementModel } from './placement-ui.ts';
import { el } from './dom.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';
import { placeAtCentre } from './placement-action.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateQuickPlacement(s: EditorState, model: PlacementModel, context: string) {
  const key = JSON.stringify([model.name, model.canPlace, model.canPlace ? '' : model.status, context]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const copy = libraryEntryCopy();
  render(
    model.name
      ? h(
          'button',
          {
            id: 'quick-place',
            type: 'button',
            class: 'primary',
            lang: copy.lang,
            'aria-label': copy.place + ': ' + model.name + ' — ' + copy.placeTitle,
            title: model.canPlace ? copy.placeTitle : model.status,
            disabled: !model.canPlace,
            onClick: () => {
              if (placeAtCentre(s, context)) s.board.focus({ preventScroll: true });
            },
          },
          copy.place,
        )
      : null,
    el('quick-placement'),
  );
}
