import { useLayoutEffect } from 'preact/hooks';
import { compactLibrary, expandedLibrary } from '../../kinetic/library-presentation.ts';
import { PartSuggestionsMount } from './PartSuggestions.tsx';
import { PartsLibrary } from './PartsLibrary.tsx';
import { Inspector } from './Inspector.tsx';
import { Workbench } from './Workbench.tsx';
import { PanelControls, PanelHeader, PanelSeparator, panelStyle, type PanelActions } from './PanelChrome.tsx';
import { defaultPanelPreferences } from '../../kinetic/panel-model.ts';
import { panelLayout } from '../../kinetic/panel-layout.ts';
import type { PanelController } from '../../kinetic/panel-controller.ts';

type Props = {
  model?: PanelController['model'];
  actions?: PanelActions;
  simpleInspector?: boolean;
  locale?: string;
};
const initial = {
  ...panelLayout(defaultPanelPreferences(), 1280),
  mobilePanel: null,
  height: null,
  top: 0,
  resizing: null,
  swiping: null,
  offset: 0,
};

export function EditorLayout({ model = initial, actions, simpleInspector, locale }: Props) {
  const expanded = expandedLibrary.value;
  const dock = model.canvasWidth >= 600 ? 'side' : model.height !== null && model.height <= 320 ? 'short' : 'bottom';
  useLayoutEffect(() => {
    compactLibrary.value = model.compact;
    // Preserve the explicitly expanded catalogue through desktop/compact reflow.
  }, [model.compact]);
  return (
    <div
      class="studio-layout"
      style={panelStyle(model)}
      data-layout={model.compact ? 'compact' : 'wide'}
      data-dock={model.compact ? dock : undefined}
      data-open-panel={model.mobilePanel ?? 'none'}
      data-library-open={model.visible.library}
      data-library-expanded={model.compact && expanded}
      data-inspector-open={model.visible.inspector}
      data-resizing={model.resizing ?? 'none'}
      data-swiping={model.swiping ?? 'none'}
    >
      <PanelControls model={model} actions={actions} />
      <aside
        id="library-panel"
        class="library editor-panel"
        data-panel="library"
        aria-labelledby="library-title"
        hidden={!model.visible.library}
      >
        <PanelHeader id="library" actions={actions} compact={model.compact} />
        <PartsLibrary />
      </aside>
      <PanelSeparator id="library" model={model} actions={actions} />
      <Workbench />
      <PanelSeparator id="inspector" model={model} actions={actions} />
      <aside
        id="inspector-panel"
        class="inspector editor-panel"
        data-panel="inspector"
        aria-labelledby="inspector-title"
        hidden={!model.visible.inspector}
      >
        <PanelHeader id="inspector" actions={actions} compact={model.compact} />
        <Inspector simple={simpleInspector} locale={locale} />
      </aside>
      <PartSuggestionsMount />
    </div>
  );
}
