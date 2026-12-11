import { Component } from 'preact';
import { inspectorCopy } from '../../kinetic/inspector-copy.ts';
import { InspectorGroup } from './InspectorGroup.tsx';
import { InspectorProject } from './InspectorProject.tsx';
import { InspectorShortcuts } from './InspectorShortcuts.tsx';

type Props = { simple?: boolean; locale?: string };

// Only startup can update these props, before the editor mounts independent control islands.
export class Inspector extends Component<Props> {
  shouldComponentUpdate(next: Props) {
    return next.simple !== this.props.simple || next.locale !== this.props.locale;
  }

  render({ simple = false, locale }: Props) {
    const copy = inspectorCopy(locale);
    const group = { open: false, lang: copy.lang };
    return (
      <div class={'panel-body inspector-body' + (simple ? ' inspector-simple' : '')}>
        <div id="save-status-panel"></div>
        <InspectorGroup id="inspector-build" title={copy.build} lang={copy.lang} open={true}>
          <div id="place-panel"></div>
          <div id="selection-panel"></div>
          <div id="saved-groups-panel"></div>
          <div id="move-panel"></div>
          <div id="edit-panel"></div>
          <div id="selection-details-panel"></div>
          <div id="selection-actions-panel"></div>
          <div id="history-panel"></div>
          <div id="room-records-panel"></div>
        </InspectorGroup>
        <InspectorGroup id="inspector-connections" title={copy.connections} {...group}>
          <div id="connect-action"></div>
          <div id="connection-panel"></div>
          <div id="disconnect-action"></div>
          <div id="connection-metrics"></div>
        </InspectorGroup>
        <InspectorGroup id="inspector-precision" title={copy.precision} {...group}>
          <div id="arrange-panel"></div>
          <div id="part-settings-panel" tabIndex={-1}></div>
          <div id="precise-panel"></div>
          <div id="grid-snap-panel"></div>
        </InspectorGroup>
        <InspectorGroup id="inspector-simulation" title={copy.simulation} {...group}>
          <div id="signal-panel"></div>
          <div id="inspection-panel"></div>
          <div id="replay-panel"></div>
        </InspectorGroup>
        <InspectorGroup id="inspector-project" title={copy.project} {...group}>
          <InspectorProject />
        </InspectorGroup>
        <InspectorGroup id="inspector-shortcuts" title={copy.shortcuts} {...group}>
          <InspectorShortcuts />
        </InspectorGroup>
      </div>
    );
  }
}
