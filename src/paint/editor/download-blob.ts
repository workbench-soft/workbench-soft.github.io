import { downloadBlob } from '../../../public/paint/modules/download-blob.js';

export function saveBlobForDocument(ownerDocument: Document, blob: Blob, name: string) {
  const view = ownerDocument.defaultView;
  if (!view) throw new Error('The export document is not attached to a browser window.');
  downloadBlob(blob, name, {
    createObjectUrl: (value) => view.URL.createObjectURL(value),
    createAnchor: () => ownerDocument.createElement('a'),
    schedule: (callback, delay) => view.setTimeout(callback, delay),
    revokeObjectUrl: (url) => view.URL.revokeObjectURL(url),
  });
}
