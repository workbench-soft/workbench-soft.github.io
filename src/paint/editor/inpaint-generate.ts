import type { DocumentSnapshot, Layer } from './types';
import { inpaint } from './state-inpaint.js';
import { shared } from './state-shared.js';
import { allowSharedTool, beginSharedEdit } from './shared-access.js';
import { createInpaintCapturePorts } from './inpaint-capture-ports.js';
import { createInpaintTargetPorts } from './inpaint-target-ports.js';
import { createInpaintResultPorts } from './inpaint-result-ports.js';
import { runInpaint } from '../engine/inpaint-workflow.js';

export async function generateInpaint(): Promise<void> {
  const form = inpaint.aiFormState.getSnapshot();
  if (form.preview) {
    form.preview.apply();
    return;
  }
  if (form.busy || form.generateDisabled || !allowSharedTool('inpaint') || !beginSharedEdit()) return;
  const release = shared.sharedDocumentEdits.captureCancellation();
  inpaint.aiRelease = release;
  try {
    return await runInpaint<Layer, DocumentSnapshot>(
      { ...form, disabled: form.generateDisabled, local: location.hostname === '127.0.0.1' },
      { ...createInpaintCapturePorts(), ...createInpaintTargetPorts(), ...createInpaintResultPorts() },
    );
  } finally {
    if (inpaint.aiRelease === release) {
      inpaint.aiRelease = null;
      release();
      shared.sharedEditor?.flush();
    } else release();
  }
}
