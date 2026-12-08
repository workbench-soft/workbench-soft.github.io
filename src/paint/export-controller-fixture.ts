import { vi } from 'vitest';
import { createExportController } from './engine/export-controller.js';
import type { EditorElementLookup } from './editor/dom-elements.js';

type Field = {
  value: string;
  checked: boolean;
  disabled: boolean;
  hidden: boolean;
  textContent: string;
  focus: ReturnType<typeof vi.fn>;
  onclick: (() => void) | null;
  oninput: (() => void) | null;
  onchange: (() => void) | null;
  onsubmit: ((event: { preventDefault(): void }) => Promise<void>) | null;
};

export function setup(eventTarget: EventTarget | null = null, native = true) {
  const fields = new Map<string, Field>();
  const field = (id: string) => {
    if (!fields.has(id))
      fields.set(id, {
        value: '',
        checked: false,
        disabled: false,
        hidden: false,
        textContent: '',
        focus: vi.fn(),
        onclick: null,
        oninput: null,
        onchange: null,
        onsubmit: null,
      });
    return fields.get(id)!;
  };
  const scale = { dataset: { scale: '2' }, onclick: null as (() => void) | null };
  const dialog = Object.assign(field('exportDialog'), {
    open: false,
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    querySelectorAll: () => [scale],
    addEventListener: vi.fn<(type: string, listener: EventListener, options: AddEventListenerOptions) => void>(),
  });
  const callbacks: BlobCallback[] = [];
  const ctx = { drawImage: vi.fn(), fillRect: vi.fn() };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ctx,
    toBlob: (cb: BlobCallback) => callbacks.push(cb),
  };
  const saveBlob = vi.fn();
  const say = vi.fn();
  Object.assign(field('exportFormat'), { value: 'image/png' });
  Object.assign(field('exportName'), { value: 'Artwork.png' });
  Object.assign(field('exportQuality'), { value: '92' });
  const api = createExportController({
    $: ((id: string) => (native ? field(id) : null)) as unknown as EditorElementLookup,
    image: { width: 100, height: 50 } as HTMLCanvasElement,
    makeCanvas: () => ({ ...canvas }) as unknown as HTMLCanvasElement,
    maxPixels: 8000000,
    busy: () => false,
    beforeOpen: () => {},
    say,
    saveBlob,
    eventTarget,
  });
  const submit = () => field('exportForm').onsubmit!({ preventDefault() {} });
  return { api, field, callbacks, saveBlob, say, dialog, submit, scale };
}
