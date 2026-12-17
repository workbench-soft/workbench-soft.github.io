import { registerPaintPort } from './paint-port-registry.js';
import type { InpaintDialogPort, InpaintMode } from '../ui/inpaint-dialog-types';

type DialogTarget = EventTarget & Pick<Document, 'getElementById'>;
type Show = Parameters<InpaintDialogPort['register']>[0];
type PopoverModule = {
  showInpaintPopover: (dialog: HTMLDialogElement, handle: HTMLElement, anchor: { x: number; y: number }) => void;
};
type PopoverLoader = () => Promise<PopoverModule>;

const defaultPopoverLoader: PopoverLoader = () =>
  import(new URL('./modules/inpaint-popover.js', location.href).href) as Promise<PopoverModule>;

export function createInpaintDialogPort(
  native: HTMLDialogElement | null,
  title: HTMLElement | null,
  loadPopover: PopoverLoader = defaultPopoverLoader,
) {
  let document: Pick<Document, 'getElementById'> | undefined = native?.ownerDocument;
  let view: Show | null = null;
  let state: InpaintMode | null = null;
  let popoverRequest = 0;
  let popoverPending = false;
  function show(next: InpaintMode) {
    if (!view && native) {
      if (next.mode === 'floating' && title) {
        const request = ++popoverRequest;
        const target = native;
        popoverPending = true;
        void loadPopover()
          .then(({ showInpaintPopover }) => {
            if (request !== popoverRequest || native !== target) return;
            popoverPending = false;
            // The request and native identity guards also protect the title:
            // React registration clears both native and title together.
            showInpaintPopover(target, title!, next.anchor);
          })
          .catch(() => {
            if (request !== popoverRequest || native !== target) return;
            popoverPending = false;
            target.showModal();
          });
      } else {
        popoverRequest++;
        popoverPending = false;
        native.showModal();
      }
      return;
    }
    if (state) return;
    state = next;
    view?.(state);
  }
  return {
    isReactOwned: () => view !== null,
    get open() {
      return native ? native.open || popoverPending : state !== null;
    },
    contains(target: Node | null) {
      return native ? native.contains(target) : Boolean(document?.getElementById('aiDialog')?.contains(target));
    },
    showModal() {
      show({ mode: 'modal' });
    },
    showFloating(anchor: { x: number; y: number }) {
      show({ mode: 'floating', anchor });
    },
    close() {
      if (native) {
        popoverRequest++;
        popoverPending = false;
        return native.close();
      }
      if (!state) return;
      state = null;
      view?.(null);
    },
    publish(
      target: DialogTarget,
      actions: InpaintDialogPort['actions'],
      formState: InpaintDialogPort['formState'],
      releaseNative = () => {},
    ) {
      const register = (show: Show) => {
        if (view || native?.open || popoverPending) return false;
        document ||= target;
        view = show;
        releaseNative();
        native = null;
        title = null;
        if (state) queueMicrotask(() => state && view!(state));
        return true;
      };
      registerPaintPort(target, 'inpaint-dialog', { register, actions, formState, cancel: actions.cancel });
    },
  };
}
