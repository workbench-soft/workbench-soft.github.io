import { useRef, useSyncExternalStore } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { FileActionButton } from './FileActionButton';
import { PaintHeaderContents } from './PaintHeader';
import type { FileCommandPort, HistoryAvailability } from './file-toolbar-types';
import { SharedProjectStatus } from './SharedProjectStatus';
import { SharedRoomControls } from './SharedRoomControls';

type Props = { port: FileCommandPort; store: StoreApi<HistoryAvailability>; target?: EventTarget };

export function FileToolbar({ port, store, target }: Props) {
  const canUndo = useStore(store, (state) => state.canUndo);
  const canRedo = useStore(store, (state) => state.canRedo);
  const { commands } = port;
  const recentOpen = useSyncExternalStore(commands.subscribeRecentOpen, commands.isRecentOpen);
  const filePicker = useRef<HTMLInputElement>(null);
  const actions = {
    new: commands.newImage,
    open: () => filePicker.current?.click(),
    undo: commands.undo,
    redo: commands.redo,
    save: commands.download,
  };
  return (
    <PaintHeaderContents
      recentOpen={recentOpen}
      toggleRecent={commands.toggleRecent}
      openFile={commands.openFile}
      filePicker={filePicker}
      sharedProject={
        target && (
          <>
            <SharedRoomControls target={target} />
            <SharedProjectStatus target={target} />
          </>
        )
      }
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
