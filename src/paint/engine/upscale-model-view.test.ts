import { expect, it, vi } from 'vitest';
import { renderNativeUpscaleModels } from './upscale-model-view.js';
import type { UpscaleModelState } from '../ui/upscale-dialog-types';
import type { EditorElementLookup } from '../editor/dom-elements.js';

it('creates native model rows in the model list owner document', () => {
  const createElement = vi.fn(() => ({
    className: '',
    textContent: '',
    type: '',
    disabled: false,
    onclick: null,
    append: vi.fn(),
  }));
  const ownerDocument = { createElement } as unknown as Document;
  const list = { ownerDocument, replaceChildren: vi.fn() };
  const elements: Record<string, unknown> = {
    modelCacheList: list,
    modelStorageInfo: { textContent: '' },
    modelPersist: { disabled: false },
    modelDownloadAll: { disabled: false },
    runtimeDelete: { disabled: false },
    modelDownloadCancel: { hidden: false },
    modelDownloadProgress: { hidden: false, removeAttribute: vi.fn(), value: 0 },
    modelDownloadStatus: { textContent: '' },
  };
  const lookup = ((id: string) => elements[id]) as unknown as EditorElementLookup;
  const state = {
    rows: [{ label: 'Real-ESRGAN', downloaded: false }],
    info: 'Ready',
    busy: false,
    persistDisabled: false,
    runtimeDisabled: false,
    downloading: false,
    downloadProgress: null,
    downloadStatus: '',
  } as unknown as UpscaleModelState;

  renderNativeUpscaleModels(lookup, state, vi.fn());

  expect(createElement).toHaveBeenNthCalledWith(1, 'div');
  expect(createElement).toHaveBeenNthCalledWith(2, 'span');
  expect(createElement).toHaveBeenNthCalledWith(3, 'button');
  expect(list.replaceChildren).toHaveBeenCalledTimes(1);
});
