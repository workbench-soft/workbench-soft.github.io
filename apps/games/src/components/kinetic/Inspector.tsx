import { Component } from 'preact';

// Existing Preact islands own their children; panel changes never reconcile them.
export class Inspector extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return (
      <div class="panel-body">
        <div id="history-panel"></div>
        <div id="selection-panel"></div>
        <div id="selection-actions-panel"></div>
        <div id="arrange-panel"></div>
        <div id="place-panel"></div>
        <div id="connect-action"></div>
        <div id="connection-panel"></div>
        <div id="disconnect-action"></div>
        <div id="signal-panel"></div>
        <div id="inspection-panel"></div>
        <div id="replay-panel"></div>
        <div id="part-settings-panel"></div>
        <div id="connection-metrics"></div>
        <div id="move-panel"></div>
        <div id="precise-panel"></div>
        <div id="grid-snap-panel"></div>
        <div id="edit-panel"></div>
        <hr />
        <div id="campaign-jump-panel"></div>
        <div id="campaign-progress-panel"></div>
        <div class="eyebrow">ROOM DETAILS</div>
        <div id="part-budget-panel"></div>
        <div class="field">
          Physics <output>60 Hz</output>
        </div>
        <div id="sound-panel"></div>
        <div id="save-status-panel"></div>
        <div id="rejected-edits-panel"></div>
        <div id="blueprint-backups-panel"></div>
        <div id="local-drafts-panel"></div>
        <div id="progress-backups-panel"></div>
        <div id="offline-status-panel"></div>
        <div id="autosave-recovery-panel"></div>
        <div id="room-access-panel"></div>
        <div id="recent-projects-panel"></div>
        <hr />
        <div class="eyebrow">SHORTCUTS</div>
        <div id="shortcut-settings"></div>
        <p class="keys" id="keyboard-help">
          Focus the canvas to use shortcuts.
          <br />
          <kbd>V</kbd> Select <kbd>H</kbd> Pan
          <br />
          <kbd>R</kbd> Rotate preview or selection (Shift: reverse) <kbd>Del</kbd> Delete
          <br />
          <kbd>Space</kbd> Run / pause
          <br />
          <kbd>Ctrl/Cmd+Z</kbd> Undo <kbd>Ctrl/Cmd+Shift+Z</kbd> Redo
          <br />
          <kbd>Ctrl+Y</kbd> Redo
          <br />
          <kbd>Ctrl/Cmd+C</kbd> Copy <kbd>Ctrl/Cmd+V</kbd> Paste
          <br />
          <kbd>Ctrl/Cmd+D</kbd> Duplicate selection
          <br />
          <kbd>Enter</kbd> Place at visible centre <kbd>Esc</kbd> Cancel placement
          <br />
          <kbd>↑</kbd> / <kbd>↓</kbd> / <kbd>←</kbd> / <kbd>→</kbd> Move (Shift: 1 px)
        </p>
      </div>
    );
  }
}
