import { Download, FilePlus, FolderOpen, Redo2, Undo2 } from 'lucide-react';
import type { FileActionId } from './file-toolbar-types';
import { uiText } from './ui-text';

const actions = {
  new: { label: 'create', title: 'create', icon: FilePlus },
  open: { label: 'open', title: 'open', icon: FolderOpen },
  undo: { label: 'undo', title: 'undoHint', icon: Undo2 },
  redo: { label: 'redo', title: 'redoHint', icon: Redo2 },
  save: { label: 'save', title: 'saveHint', icon: Download },
} as const;

type Props = { id: FileActionId; disabled?: boolean; run?: () => unknown };

export function FileActionButton({ id, disabled = false, run }: Props) {
  const text = uiText().dialog;
  const action = actions[id];
  return (
    <button
      id={id}
      type="button"
      data-paint-react={run ? '' : undefined}
      aria-label={text[action.title]}
      title={text[action.title]}
      disabled={disabled}
      onClick={run ? () => run() : undefined}
    >
      <action.icon aria-hidden="true" size={24} strokeWidth={1.6} />
      <span>{text[action.label]}</span>
    </button>
  );
}
