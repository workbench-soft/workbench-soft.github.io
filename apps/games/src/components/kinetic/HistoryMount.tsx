import { Component } from 'preact';

// Panel resize/collapse preserves the separately rendered history buttons and focus.
export class HistoryMount extends Component {
  shouldComponentUpdate() {
    return false;
  }
  render() {
    return <div id="history-rail" class="history-rail"></div>;
  }
}
