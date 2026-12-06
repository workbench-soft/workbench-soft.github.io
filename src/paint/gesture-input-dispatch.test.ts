import { describe, expect, it } from 'vitest';
import { beginEditorGesture } from './engine/gesture-input-start';
import { gestureStartFixture } from './gesture-input-start-fixture';

describe('Paint gesture input dispatch', () => {
  it.each([false, true])('invalidates recognition before resize with pending=%s', (pending) => {
    const f = gestureStartFixture();
    f.target.handle = true;
    f.target.corner = 'se';
    f.ports.smartPending.mockReturnValue(pending);
    beginEditorGesture(f.event, f.ports);
    expect(f.calls.slice(5)).toEqual(
      pending ? ['invalidateSmart', 'finishSmart', 'resize'] : ['invalidateSmart', 'resize'],
    );
    expect(f.ports.resize).toHaveBeenCalledWith(f.event, f.raw, 'se');
    if (pending) expect(f.ports.finishSmart).toHaveBeenCalledWith('Recognition cancelled.');
    expect(f.ports.canEdit).not.toHaveBeenCalled();
  });

  it('passes mask handles to mask input without invalidating recognition or resizing the image', () => {
    const f = gestureStartFixture();
    f.state.tool = 'inpaint';
    f.target.handle = true;
    f.target.corner = 'nw';
    beginEditorGesture(f.event, f.ports);
    expect(f.calls.slice(5)).toEqual(['mask']);
    expect(f.ports.mask).toHaveBeenCalledWith(f.event, f.raw, 'nw');
  });

  it.each(['fill', 'eyedropper', 'text'])('dispatches the %s point action', (tool) => {
    const f = gestureStartFixture();
    f.state.tool = tool;
    beginEditorGesture(f.event, f.ports);
    expect(f.calls.slice(5)).toEqual([tool === 'text' ? 'text' : 'pointTool']);
    expect(tool === 'text' ? f.ports.text : f.ports.pointTool).toHaveBeenCalledWith(f.raw);
  });

  it('sets the clone source before guide, status and overlay updates, without checking editability', () => {
    const f = gestureStartFixture();
    f.state.tool = 'clone';
    f.state.sampling = true;
    beginEditorGesture(f.event, f.ports);
    expect(f.calls.slice(5)).toEqual(['sample', 'guide', 'say', 'overlay']);
    expect(f.ports.sample).toHaveBeenCalledWith(f.raw);
    expect(f.ports.canEdit).not.toHaveBeenCalled();
  });

  it.each(['smart', 'wand'] as const)('passes the selection mode to %s', (tool) => {
    const f = gestureStartFixture();
    f.state.tool = tool;
    beginEditorGesture(f.event, f.ports);
    expect(f.ports[tool]).toHaveBeenCalledWith(f.raw, 'subtract');
    expect(f.ports.maskMode).toHaveBeenCalledWith(f.event);
    expect(f.ports.canEdit).not.toHaveBeenCalled();
  });

  it('reports missing clone sources and locked layers while allowing selections', () => {
    const f = gestureStartFixture();
    f.state.tool = 'clone';
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.say).toHaveBeenLastCalledWith(
      'Alt/Option + click or use Set anchor to choose the clone source first.',
    );
    f.state.hasSource = true;
    f.ports.canEdit.mockReturnValue(false);
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.say).toHaveBeenLastCalledWith('Select a visible, unlocked layer to edit.');
    expect(f.ports.drawing).not.toHaveBeenCalled();
    f.state.tool = 'lasso';
    f.state.isSelection = true;
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.drawing).toHaveBeenCalledWith(f.raw, f.event, null, 'subtract');
  });
});
