import { h, render } from 'preact';
import { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { linkOptions, validLinkSelection } from './link-model.ts';
import { selectionCount } from './selection-state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateLinkPicker(s: EditorState) {
  const options = linkOptions(s.design, s.selected);
  s.selectedLink = validLinkSelection(options, s.selectedLink);
  const enabled = s.connected && !s.running && s.member?.role !== 'viewer' && selectionCount(s) <= 1;
  const key = JSON.stringify([options, enabled, s.selectedLink]);
  if (rendered.get(s) === key) return;
  render(
    h(ConnectionPicker, {
      options,
      enabled,
      selected: s.selectedLink,
      onSelect: (id) => {
        s.selectedLink = id;
        updateLinkPicker(s);
      },
      onRemove: () => {
        const selected = validLinkSelection(linkOptions(s.design, s.selected), s.selectedLink);
        if (s.connected && !s.running && s.member?.role !== 'viewer' && selectionCount(s) <= 1 && selected)
          s.send({ t: 'unlink', id: selected });
      },
    }),
    el('connection-panel'),
  );
  rendered.set(s, key);
}
