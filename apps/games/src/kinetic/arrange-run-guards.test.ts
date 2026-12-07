import { describe, expect, it, vi } from 'vitest';
import { arrangeState } from './arrange-test-support.ts';
import { runClient } from './run-control-state.ts';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { performArrangement, commitArrangement } from './arrange-actions.ts';
import { arrange } from '../shared/machine-arrange-fixture.ts';
import { rotate } from './actions.ts';
import { replaceSelection } from './selection-state.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { rotationHandle } from './rotation-handle.ts';
import { beginRotationDrag, moveRotationDrag } from './rotation-drag.ts';
import { finishRotationDrag } from './rotation-finish.ts';
import { rotationDrags } from './rotation-state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
describe('Arrangement and simulation transaction boundaries', () => {
  it.each([false, true])(
    'refuses retained native, numeric and keyboard actions during local=%s pending work',
    (local) => {
      const s = arrangeState(),
        status = local ? 'local-saved' : 'saved';
      if (local) s.localSend = vi.fn<(command: object) => boolean>(() => true);
      rememberSaveStatus(s, status);
      replaceSelection(s, ['a', 'b', 'c']);
      runClient(s).status = 'idle';
      const context = arrangementContext(s),
        command = arrange(s.design.parts, { t: 'rotate', angle: Math.PI / 8 }),
        handle = rotationHandle(s)!;
      runClient(s).status = 'pending';
      expect(arrangementModel(s, status)).toMatchObject({
        pending: true,
        rotate: false,
        align: false,
        distribute: false,
      });
      expect(commitArrangement(s, command, context).sent).toBe(false);
      for (const operation of [
        { t: 'align', axis: 'x', anchor: 'start' },
        { t: 'distribute', axis: 'y' },
        command.operation,
      ] as const)
        expect(performArrangement(s, operation)).toContain('simulation action');
      rotate(s, 1);
      expect(beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent)).toBe(false);
      expect(s.send).not.toHaveBeenCalled();
      runClient(s).status = 'idle';
      expect(arrangementModel(s, status)).toMatchObject({
        pending: false,
        rotate: true,
        align: true,
        distribute: true,
      });
      expect(commitArrangement(s, command, arrangementContext(s)).sent).toBe(true);
      expect(s.send).toHaveBeenCalledOnce();
    },
  );
  it.each(['paused', 'running', 'victory', 'timeout'] as const)('requires Reset after phase %s', (phase) => {
    const s = arrangeState(),
      context = arrangementContext(s),
      command = arrange(s.design.parts.slice(0, 2), { t: 'rotate', angle: 1 });
    s.phase = phase;
    s.running = phase === 'running';
    expect(arrangementModel(s, 'saved').reason).toContain('Reset');
    expect(commitArrangement(s, command, context).sent).toBe(false);
    rotate(s, 1);
    expect(rotationHandle(s)).toBeUndefined();
    expect(s.send).not.toHaveBeenCalled();
  });
  it.each(['move', 'release'])('restores the entire preview when a pending simulation precedes %s', (action) => {
    const s = arrangeState(),
      before = structuredClone([...s.current.values()]),
      handle = rotationHandle(s)!;
    beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent);
    moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y });
    expect([...s.current.values()]).not.toEqual(before);
    runClient(s).status = 'pending';
    if (action === 'move') moveRotationDrag(s, { x: handle.centre.x, y: handle.centre.y + handle.radius });
    else finishRotationDrag(s, true);
    expect(rotationDrags.has(s)).toBe(false);
    expect([...s.current.values()]).toEqual(before);
    expect(s.send).not.toHaveBeenCalled();
  });
});
