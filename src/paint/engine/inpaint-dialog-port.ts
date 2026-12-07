import { registerPaintPort } from './paint-port-registry.js';
import { showInpaintPopover } from './inpaint-popover.js';
import type { InpaintDialogPort, InpaintMode } from '../ui/inpaint-dialog-types';

type DialogTarget = EventTarget & Pick<Document, 'getElementById'>;
type Show = Parameters<InpaintDialogPort['register']>[0];

export function createInpaintDialogPort(native: HTMLDialogElement | null, title: HTMLElement | null) {
  let document: Pick<Document, 'getElementById'> | undefined = native?.ownerDocument;
  let view: Show | null = null;
  let state: InpaintMode | null = null;
  function show(next: InpaintMode) {
    if (!view && native) {
      if (next.mode === 'floating') showInpaintPopover(native, title!, next.anchor);
      else native.showModal();
      return;
    }
    if (state) return;
    state = next;
    view?.(state);
  }
  return {
    isReactOwned: () => view !== null,
    get open() {
      return native ? native.open : state !== null;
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
      if (native) return native.close();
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
        if (view || native?.open) return false;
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
