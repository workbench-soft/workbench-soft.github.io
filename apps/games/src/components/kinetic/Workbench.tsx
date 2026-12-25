import { Component } from 'preact';
import { srOnly } from './sr-only.ts';
import { workbenchControlsCopy } from './workbench-controls-copy.ts';

// Keep the canvas, GPU sibling and independently rendered controls mounted.
export class Workbench extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    const t = workbenchControlsCopy();
    return (
      <section class="workbench" aria-label={t.workbench} lang={t.lang}>
        <div class="workbench-overlays">
          <div class="canvas-top">
            <span class="chip">● {t.chip}</span>
            <fieldset class="tools" id="view-tools" aria-label={t.tools}></fieldset>
          </div>
          <div id="objective-panel"></div>
          <div id="victory-panel"></div>
          <div id="starter-hint-panel"></div>
          <div id="empty-board-hint-panel"></div>
          <div id="run-outcome-panel"></div>
          <div id="mission-reset-panel"></div>
          <fieldset id="transport-panel" class="transport" aria-label={t.controls}></fieldset>
        </div>
        <canvas id="board" tabIndex={0} aria-label={t.canvas} aria-describedby="keyboard-help"></canvas>
        <div id="context-part-tools-panel"></div>
        <div id="group-context-menu-panel"></div>
        <div id="notice-panel"></div>
        <output id="save-announcement" style={srOnly}></output>
      </section>
    );
  }
}
