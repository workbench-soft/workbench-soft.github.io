import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import {
  calculateScopePreview,
  scopeTransfers,
  type ScopeMessage,
  type ScopeReply,
} from './color-correction-scope-job';

let source: ColorScopeInput | undefined;

self.addEventListener('message', (event: MessageEvent<ScopeMessage>) => {
  if (event.data.kind === 'source') {
    source = event.data.source;
    return;
  }
  const { id, view } = event.data.work;
  let reply: ScopeReply;
  try {
    reply = { id, result: source ? calculateScopePreview(source, view) : null };
  } catch {
    reply = { id, result: null };
  }
  self.postMessage(reply, { transfer: reply.result ? scopeTransfers(reply.result) : [] });
});
