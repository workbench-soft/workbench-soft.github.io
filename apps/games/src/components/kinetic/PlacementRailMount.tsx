import { Component } from 'preact';

// Preserve the placement island and its focus across panel layout changes.
export class PlacementRailMount extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return (
      <>
        <div id="quick-placement"></div>
        <div id="quick-connection"></div>
      </>
    );
  }
}
