import { Component } from 'preact';
import { partsPanelCopy } from './parts-panel-copy.ts';

// Existing Preact islands own their children; panel changes never reconcile them.
export class PartsLibrary extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    const t = partsPanelCopy();
    return (
      <>
        <div class="panel-body">
          <div id="parts-library" class="library-content"></div>
          <div class="connect" lang={t.lang}>
            <span class="eyebrow">{t.connectStep}</span>
            <div id="link-tool-panel"></div>
            <p>{t.connectHelp}</p>
          </div>
        </div>
        <div id="part-about-overlay"></div>
      </>
    );
  }
}
