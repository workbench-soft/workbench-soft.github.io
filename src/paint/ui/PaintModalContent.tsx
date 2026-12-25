import * as Dialog from '@radix-ui/react-dialog';
import { useLayoutEffect, type ComponentProps } from 'react';
import { awaitEditorPort } from './paint-mount-lifecycle';
import { revealDialogFocus } from './reveal-dialog-focus';
import { uiLanguage } from './ui-text';

type Props = ComponentProps<typeof Dialog.Content> & { blocksEditor?: boolean };

// Lives exactly as long as the content, so an exit animation still blocks the editor.
function ModalPresence() {
  useLayoutEffect(() => {
    let leave: (() => void) | undefined;
    const stop = awaitEditorPort(document, 'modal-presence', (port) => {
      leave = port.enter();
    });
    return () => {
      stop();
      leave?.();
    };
  }, []);
  return null;
}

// Editor shortcuts, paste and drop stay off while this content is on screen.
export function PaintModalContent({ blocksEditor = true, children, ...props }: Props) {
  return (
    <Dialog.Content
      lang={uiLanguage()}
      data-paint-modal={blocksEditor ? '' : undefined}
      onFocusCapture={revealDialogFocus}
      {...props}
    >
      {blocksEditor && <ModalPresence />}
      {children}
    </Dialog.Content>
  );
}
