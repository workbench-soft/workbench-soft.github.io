import { downloadBlob as downloadWithPorts } from '../engine/download-blob.js';

export function downloadBlob(blob: Blob, name: string, ownerDocument: Document) {
  const view = ownerDocument.defaultView;
  if (!view) throw new Error('The document cannot create download links.');
  downloadWithPorts(blob, name, {
    createObjectUrl: (value) => view.URL.createObjectURL(value),
    createAnchor: () => ownerDocument.createElement('a'),
    schedule: (callback, delay) => view.setTimeout(callback, delay),
    revokeObjectUrl: (url) => view.URL.revokeObjectURL(url),
  });
}
