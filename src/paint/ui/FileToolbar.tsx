import { useSyncExternalStore } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { FileActionButton } from './FileActionButton';
import { PaintHeaderContents } from './PaintHeader';
import type { FileCommandPort, HistoryAvailability } from './file-toolbar-types';

type Props = { port: FileCommandPort; store: StoreApi<HistoryAvailability> };

export function FileToolbar({ port, store }: Props) {
  const canUndo = useStore(store, (state) => state.canUndo);
  const canRedo = useStore(store, (state) => state.canRedo);
  const { commands } = port;
  const recentOpen = useSyncExternalStore(commands.subscribeRecentOpen, commands.isRecentOpen);
  const actions = {
    new: commands.newImage,
    open: commands.openPicker,
    undo: commands.undo,
    redo: commands.redo,
    save: commands.download,
  };
  return (
    <PaintHeaderContents
      recentOpen={recentOpen}
      toggleRecent={commands.toggleRecent}
      openFile={commands.openFile}
      renderAction={(id) => (
        <FileActionButton
          id={id}
          disabled={(id === 'undo' && !canUndo) || (id === 'redo' && !canRedo)}
          run={actions[id]}
        />
      )}
    />
  );
}
