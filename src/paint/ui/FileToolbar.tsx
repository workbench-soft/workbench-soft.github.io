import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { FileActionButton } from './FileActionButton';
import { fileActionIds, type FileActionId, type FileCommandPort, type HistoryAvailability } from './file-toolbar-types';

type Props = {
  port: FileCommandPort;
  store: StoreApi<HistoryAvailability>;
  slots: Record<FileActionId, HTMLElement>;
};

export function FileToolbar({ port, store, slots }: Props) {
  const canUndo = useStore(store, (state) => state.canUndo);
  const canRedo = useStore(store, (state) => state.canRedo);
  const commands = {
    new: port.commands.newImage,
    open: port.commands.openPicker,
    undo: port.commands.undo,
    redo: port.commands.redo,
    save: port.commands.download,
  };
  return fileActionIds.map((id) =>
    createPortal(
      <FileActionButton
        id={id}
        disabled={(id === 'undo' && !canUndo) || (id === 'redo' && !canRedo)}
        run={commands[id]}
      />,
      slots[id],
      id,
    ),
  );
}
