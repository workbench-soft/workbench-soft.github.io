import { vi } from 'vitest';
import { initializeInputState } from './editor/input-state';
import { initializePointerState } from './editor/pointer-state';
import { input } from './editor/state-input';
import { model } from './editor/state-model';
import { recovery } from './editor/state-recovery';
import { shared } from './editor/state-shared';
import { surfaces } from './editor/state-surfaces';
import { documentState } from './editor/document-capture';
import { restore } from './editor/document-restore';
import { choose } from './editor/tool-palette';
import { createSharedLocalPorts } from './editor/shared-local-ports';
import type { DocumentSnapshot } from './editor/types';

vi.mock('./editor/document-capture', () => ({ documentState: vi.fn(), refreshDirtyState: vi.fn() }));
vi.mock('./editor/document-restore', () => ({ restore: vi.fn(), resetCloneState: vi.fn() }));
vi.mock('./editor/selection-state', () => ({ clearMask: vi.fn() }));
vi.mock('./editor/tool-palette', () => ({ choose: vi.fn() }));
vi.mock('./editor/project-save', () => ({ recoveryStatus: vi.fn() }));
vi.mock('./editor/pointer-indicators', () => ({ refreshCloneIndicators: vi.fn() }));
vi.mock('./editor/viewport-render', () => ({ scheduleView: vi.fn() }));
vi.mock('./editor/selection-preview', () => ({ renderOverlay: vi.fn() }));

export function temporaryLocalFixture() {
  vi.clearAllMocks();
  initializeInputState();
  initializePointerState();
  const snapshot: DocumentSnapshot = { layers: [], activeId: 1, width: 20, height: 10, revision: Symbol() };
  vi.mocked(documentState).mockReturnValue(snapshot);
  const transitions: { tool: string; altHeld: boolean; returnTool: string | null }[] = [];
  const restoring: { altHeld: boolean; returnTool: string | null }[] = [];
  const effects: string[] = [];
  vi.mocked(choose).mockImplementation((tool) => {
    transitions.push({ tool, altHeld: input.altHeld, returnTool: input.altReturnTool });
    effects.push('choose');
    input.tool = tool;
    input.lastNonMoveTool = tool;
    return true;
  });
  vi.mocked(restore).mockImplementation(() => {
    effects.push('restore');
    restoring.push({ altHeld: input.altHeld, returnTool: input.altReturnTool });
  });
  const access = vi.fn(() => ({ allowed: true, reason: null as string | null }));
  Object.assign(model, { documentRevisions: { reset: vi.fn() } });
  Object.assign(recovery, { autosave: { cancel: vi.fn() } });
  Object.assign(shared, { sharedEditor: { access }, sharedPresence: { clear: vi.fn() } });
  const focus = vi.fn();
  Object.assign(surfaces, { stage: { focus } });
  return { input, snapshot, access, transitions, restoring, effects, focus, ports: createSharedLocalPorts() };
}
