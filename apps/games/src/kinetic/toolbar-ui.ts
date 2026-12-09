import { h, render } from 'preact';
import { WorkbenchTools } from '../components/kinetic/WorkbenchTools.tsx';
import { LinkTool } from '../components/kinetic/LinkTool.tsx';
import { toolbarModel, type ViewAction } from './toolbar-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { updateFeedback } from './feedback-ui.ts';
import { setTool } from './inspector.ts';
import { enableScene } from './scene-control.ts';
import { setRenderQuality } from './quality-control.ts';
import type { RenderQuality } from './scene-quality.ts';
import { fit, resetView, zoom } from './viewport.ts';
import { cancelPointers } from './pointer-edit.ts';
import { fitWorkbench } from './fit-workbench.ts';
import { compassMount } from './orbit-indicator.ts';
import { isOrbitStep, stepOrbit } from './orbit-step.ts';
import { outsideCount } from './offscreen-state.ts';

const rendered = new WeakMap<EditorState, string>();

function viewAction(s: EditorState, action: ViewAction) {
  if (isOrbitStep(action) && !s.orbit) return;
  cancelPointers(s, 'Move cancelled before changing the view.');
  if (action === 'select' || action === 'pan') setTool(s, action);
  else if (isOrbitStep(action)) stepOrbit(s, action);
  else if (action === 'zoom-in') zoom(s, 1.25);
  else if (action === 'zoom-out') zoom(s, 0.8);
  else if (action === 'zoom-reset' || action === 'fit-selection') {
    fitWorkbench(s, action === 'fit-selection');
  } else if (action === 'reset-view') resetView(s);
  else if (action.startsWith('quality-')) {
    setRenderQuality(s, action.slice(8) as RenderQuality);
    updateToolbar(s);
  } else {
    s.orbit = !s.orbit;
    s.scene?.setVisible(s.orbit);
    if (s.orbit) void enableScene(s);
    s.velocity = { x: 0, y: 0 };
    setTool(s, s.orbit ? 'pan' : 'select');
    fit(s);
    updateFeedback(
      'notice',
      s.orbit ? 'Drag to orbit. Select tool to edit; right-drag to orbit.' : 'Precision 2D view.',
    );
  }
}

export function updateToolbar(s: EditorState) {
  const model = toolbarModel(s, outsideCount(s));
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  render(
    h(WorkbenchTools, { model, onAction: (action) => viewAction(s, action), onCompass: compassMount(s) }),
    el('view-tools'),
  );
  render(
    h(LinkTool, {
      active: model.link,
      enabled: model.canLink,
      onSelect: () => {
        if (!toolbarModel(s).canLink) return;
        setTool(s, 'link');
        fitWorkbench(s, false, true);
      },
    }),
    el('link-tool-panel'),
  );
  rendered.set(s, key);
}
