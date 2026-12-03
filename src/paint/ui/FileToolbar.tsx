import { Download, FilePlus, FolderOpen, Redo2, Undo2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { FileActionId, FileCommandPort, HistoryAvailability } from './file-toolbar-types';

type Props = {
  port: FileCommandPort;
  store: StoreApi<HistoryAvailability>;
  slots: Record<FileActionId, HTMLElement>;
};

export function FileToolbar({ port, store, slots }: Props) {
  const canUndo = useStore(store, (state) => state.canUndo);
  const canRedo = useStore(store, (state) => state.canRedo);
  const actions = [
    { id: 'new', label: 'New', title: 'New', icon: FilePlus, run: port.commands.newImage },
    { id: 'open', label: 'Open', title: 'Open', icon: FolderOpen, run: port.commands.openPicker },
    { id: 'undo', label: 'Undo', title: 'Undo · Ctrl/⌘+Z', icon: Undo2, run: port.commands.undo, disabled: !canUndo },
    {
      id: 'redo',
      label: 'Redo',
      title: 'Redo · Ctrl/⌘+Shift+Z',
      icon: Redo2,
      run: port.commands.redo,
      disabled: !canRedo,
    },
    { id: 'save', label: 'Export', title: 'Export · Ctrl/⌘+S', icon: Download, run: port.commands.download },
  ] as const;
  return actions.map((action) =>
    createPortal(
      <button
        id={action.id}
        type="button"
        data-paint-react=""
        aria-label={action.title}
        title={action.title}
        disabled={'disabled' in action && action.disabled}
        onClick={() => action.run()}
      >
        <action.icon aria-hidden="true" size={24} strokeWidth={1.6} />
        <span>{action.label}</span>
      </button>,
      slots[action.id],
      action.id,
    ),
  );
}
