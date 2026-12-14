import { Component } from 'preact';

export class MissionAttemptMount extends Component {
  shouldComponentUpdate() {
    return false;
  }

  render() {
    return (
      <div id="mission-attempt-mount">
        <output id="mission-attempt-announcement" aria-live="polite" aria-atomic="true"></output>
      </div>
    );
  }
}
