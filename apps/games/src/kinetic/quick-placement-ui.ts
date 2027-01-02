import { drawnPathCopy } from './drawn-path-copy.ts';
import { starterButton } from './starter-placement-button.ts';
import { partsPanelCopy } from '../components/kinetic/parts-panel-copy.ts';
import { placementUnchanged } from './placement-context.ts';
import { Fragment, h, render } from 'preact';
import type { EditorState } from './state.ts';
import type { PlacementModel } from './placement-ui.ts';
import { el } from './dom.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';
import { placeAtCentre } from './placement-action.ts';
import { starterBuildNext } from './starter-build.ts';
import { starterBuildCopy } from './starter-build-copy.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';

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
    model.finish,
  ]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const copy = libraryEntryCopy();
  const cancel = partsPanelCopy();
  const chute = drawnPathCopy();
  const title = model.finish ? chute.finish : model.suggested ? starterBuildCopy().addRamp : copy.placeTitle;
  render(
    model.name
      ? h(
          Fragment,
          null,
          h(
            'button',
            {
              id: 'quick-place',
              type: 'button',
              class: 'primary',
              lang: copy.lang,
              'aria-label': model.finish || model.suggested ? title : copy.place + ': ' + model.name + ' — ' + title,
              'data-suggested': model.suggested,
              title: model.canPlace ? title : model.status,
              disabled: !model.canPlace,
              onClick: () => {
                if (placeAtCentre(s, context, model.suggested)) s.board.focus({ preventScroll: true });
              },
            },
            h('span', { class: 'quick-place-label' }, model.finish ? chute.finish : copy.place),
            h('span', { class: 'quick-place-icon', 'aria-hidden': true }, model.finish ? '✓' : '＋'),
          ),
          h(
            'button',
            {
              id: 'quick-cancel-place',
              type: 'button',
              lang: cancel.lang,
              'aria-label': cancel.cancel,
              title: cancel.cancel,
              onClick: () => {
                if (!placementUnchanged(s, context)) return;
                setTool(s, 'select');
                s.board.focus({ preventScroll: true });
              },
            },
            '×',
          ),
        )
      : next
        ? starterButton(s, next)
        : null,
    el('quick-placement'),
  );
}
