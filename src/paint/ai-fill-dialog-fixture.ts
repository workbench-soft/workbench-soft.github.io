import { vi } from 'vitest';
import { inpaint } from './editor/state-inpaint';
import { input } from './editor/state-input';
import { model } from './editor/state-model';
import { shared } from './editor/state-shared';
import type { DocumentSnapshot } from './editor/types';
import type { EditorElementLookup } from './editor/dom-elements.js';
import type { InpaintFormSnapshot } from './ui/inpaint-dialog-types';
import { createSharedDocumentEdits } from './engine/shared-document-edits';
import { createTouchTracker } from './engine/pointer-input';
import { createInpaintFormState, renderNativeInpaintForm } from '../../public/paint/modules/inpaint-form-state.js';
import { aiFillFields } from './ai-fill-fields';

vi.mock('./editor/shared-access', () => ({ allowSharedTool: () => true }));
vi.mock('./editor/document-state', () => ({ canEdit: () => true }));
vi.mock('./editor/tool-settings', () => ({ say: vi.fn() }));
vi.mock('./editor/tool-palette', () => ({ choose: vi.fn() }));
vi.mock('./editor/temporary-tools', () => ({ setAltHeld: vi.fn() }));

export function aiFillDialogFixture(hostname = '127.0.0.1') {
  const fields = aiFillFields();
  let opened = false;
  inpaint.aiDialog = {
    get open() {
      return opened;
    },
    isReactOwned: () => false,
    contains: () => false,
    showModal() {
      opened = true;
    },
    showFloating() {
      opened = true;
    },
    close() {
      opened = false;
    },
    publish() {},
  };
  const lookup = ((key: keyof typeof fields) => fields[key]) as unknown as EditorElementLookup;
  inpaint.aiFormState = createInpaintFormState((state: InpaintFormSnapshot) => renderNativeInpaintForm(lookup, state));
  inpaint.aiRequest = inpaint.aiStatusRequest = null;
  inpaint.aiFloating = false;
  input.gesture = null;
  input.touches = createTouchTracker();
  input.selected = true;
  input.selectionBounds = { x: 1, y: 2, w: 10, h: 10 };
  input.tool = 'brush';
  input.selections = new Set(['rectSelect']);
  model.loadingProject = false;
  shared.sharedDocumentEdits = createSharedDocumentEdits<DocumentSnapshot>({
    active: () => false,
    commands: () => undefined,
    snapshot() {
      throw new Error('Dialog test must not capture artwork.');
    },
    cache: { record: () => undefined },
    restore() {},
    failed() {},
    changed() {},
  });
  const requests: { signal: AbortSignal; resolve: (response: Response) => void }[] = [];
  const fetch = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => {
    const signal = init?.signal;
    if (!signal) throw new Error('Status requests require an owned abort signal.');
    return new Promise<Response>((resolve) => requests.push({ signal, resolve }));
  });
  vi.stubGlobal('location', { hostname });
  vi.stubGlobal('fetch', fetch);
  return { fields, requests, fetch };
}
