import { Download, FilePlus, FolderOpen, Redo2, Undo2 } from 'lucide-react';
import type { FileActionId } from './file-toolbar-types';

const actions = {
  new: { label: 'New', title: 'New', icon: FilePlus },
  open: { label: 'Open', title: 'Open', icon: FolderOpen },
  undo: { label: 'Undo', title: 'Undo · Ctrl/⌘+Z', icon: Undo2 },
  redo: { label: 'Redo', title: 'Redo · Ctrl/⌘+Shift+Z', icon: Redo2 },
  save: { label: 'Export', title: 'Export · Ctrl/⌘+S', icon: Download },
};

type Props = { id: FileActionId; disabled?: boolean; run?: () => unknown };

export function FileActionButton({ id, disabled = false, run }: Props) {
  const action = actions[id];
  return (
    <button
      id={id}
      type="button"
      data-paint-react={run ? '' : undefined}
      aria-label={action.title}
      title={action.title}
      disabled={disabled}
      onClick={run ? () => run() : undefined}
    >
      <action.icon aria-hidden="true" size={24} strokeWidth={1.6} />
      <span>{action.label}</span>
    </button>
  );
}
