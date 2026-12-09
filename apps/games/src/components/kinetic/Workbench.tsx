import { Component } from 'preact';

// Keep the canvas, GPU sibling and independently rendered controls mounted.
export class Workbench extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return (
      <section class="workbench" aria-label="Mechanism workbench">
        <div class="workbench-overlays">
          <div class="canvas-top">
            <span class="chip">● WORKBENCH</span>
            <fieldset class="tools" id="view-tools" aria-label="View and editing tools"></fieldset>
          </div>
          <div id="objective-panel"></div>
          <div id="victory-panel"></div>
          <div id="starter-hint-panel"></div>
          <div id="empty-board-hint-panel"></div>
          <div id="run-outcome-panel"></div>
          <fieldset id="transport-panel" class="transport" aria-label="Simulation controls"></fieldset>
        </div>
        <canvas id="board" tabIndex={0} aria-label="Shared physics canvas" aria-describedby="keyboard-help"></canvas>
        <div id="group-context-menu-panel"></div>
        <div id="notice-panel"></div>
      </section>
    );
  }
}
