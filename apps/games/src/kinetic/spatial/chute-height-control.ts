import { h, render } from 'preact';
import { useState } from 'preact/hooks';
import { WORLD } from '../../shared/machine.ts';
import { drawnPathCopy } from '../drawn-path-copy.ts';
import { drawsPath } from '../drawn-path-draft.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import type { EditorState } from '../state.ts';
import { FLOOR_Y, spatialSession } from './session.ts';

interface ChuteHeightProps {
  state: EditorState;
  visible: boolean;
  height: string;
}

const controls = new WeakMap<EditorState, { host: HTMLSpanElement; visible?: boolean; height?: string }>();

function ChuteHeightField({ state, visible, height }: ChuteHeightProps) {
  const copy = drawnPathCopy();
  const [draft, setDraft] = useState<string | null>(null);

  return h(
    'label',
    { className: 'chute-height', lang: copy.lang, hidden: !visible },
    copy.height,
    h('input', {
      id: 'chute-height',
      type: 'number',
      inputMode: 'numeric',
      min: FLOOR_Y - WORLD,
      max: FLOOR_Y + WORLD,
      step: 1,
      value: draft ?? height,
      onFocus: (event) => setDraft(event.currentTarget.value),
      onInput(event) {
        const input = event.currentTarget;
        setDraft(input.value);
        if (!visible || !input.value || !input.validity.valid || !canEditScene(state) || state.running) return;
        spatialSession(state).gridY = FLOOR_Y - input.valueAsNumber;
        state.invalidate();
      },
      onBlur: () => setDraft(null),
    }),
  );
}

export function chuteHeightControl(s: EditorState) {
  const host = document.createElement('span');
  host.className = 'chute-height-host';
  controls.set(s, { host });
  syncChuteHeight(s);
  return host;
}

export function syncChuteHeight(s: EditorState) {
  const control = controls.get(s);
  if (!control) return;
  const { view, gridY } = spatialSession(s);
  const visible = drawsPath(s) && !s.running && canEditScene(s) && (view === 'top' || view === 'perspective');
  const height = String(FLOOR_Y - gridY);
  if (control.visible === visible && control.height === height) return;
  control.visible = visible;
  control.height = height;
  render(h(ChuteHeightField, { state: s, visible, height }), control.host);
}
