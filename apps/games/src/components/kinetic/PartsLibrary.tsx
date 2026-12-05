import { Component } from 'preact';

// Existing Preact islands own their children; panel changes never reconcile them.
export class PartsLibrary extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return (
      <div class="panel-body">
        <p>Use the available pieces to build your route.</p>
        <div id="parts-library" class="library-content"></div>
        <div class="connect">
          <span class="eyebrow">02 / CONNECT</span>
          <div id="link-tool-panel"></div>
          <p>
            Pick two compatible parts. Wire sensors and relays, mesh gears at touching distance, or connect two
            separated pulleys with a belt.
          </p>
        </div>
      </div>
    );
  }
}
