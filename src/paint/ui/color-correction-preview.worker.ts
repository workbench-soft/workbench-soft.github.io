import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import {
  calculatePreviewFrames,
  previewTransfers,
  type PreviewMessage,
  type PreviewReply,
} from './color-correction-preview-job';

let source: ColorScopeInput | undefined;
self.addEventListener('message', (event: MessageEvent<PreviewMessage>) => {
  if (event.data.kind === 'source') {
    source = event.data.source;
    return;
  }
  const { id, view } = event.data.work;
  let reply: PreviewReply;
  try {
    reply = { id, result: source ? calculatePreviewFrames(source, view) : null };
  } catch {
    reply = { id, result: null };
  }
  self.postMessage(reply, { transfer: reply.result ? previewTransfers(reply.result) : [] });
});
