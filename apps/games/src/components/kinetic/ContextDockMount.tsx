import { Component } from 'preact';

// The separately rendered dock must survive the panel layout's own updates.
export class ContextDockMount extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return <div id="context-part-tools-dock"></div>;
  }
}
