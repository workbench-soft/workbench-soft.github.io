import { h, render } from 'preact';
import { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { linkOptions, validLinkSelection } from './link-model.ts';
import { portUnavailable } from './port-authoring-availability.ts';
import { readSaveStatus } from './save-status-state.ts';
import { linkLabelCopy } from './link-label-copy.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateLinkPicker(s: EditorState) {
  const options = linkOptions(s.design, s.selected);
  s.selectedLink = validLinkSelection(options, s.selectedLink);
  const unavailable = portUnavailable(s, readSaveStatus(s));
  const enabled = !unavailable;
  const reason = unavailable || (!s.selectedLink ? linkLabelCopy().choose : '');
  const key = JSON.stringify([options, enabled, reason, s.selectedLink]);
  if (rendered.get(s) === key) return;
  render(
    h(ConnectionPicker, {
      options,
      enabled,
      reason,
      selected: s.selectedLink,
      onSelect: (id) => {
        s.selectedLink = id;
        updateLinkPicker(s);
      },
      onRemove: () => {
        const selected = validLinkSelection(linkOptions(s.design, s.selected), s.selectedLink);
        if (!portUnavailable(s, readSaveStatus(s)) && selected) s.send({ t: 'unlink', id: selected });
      },
    }),
    el('connection-panel'),
  );
  rendered.set(s, key);
}
