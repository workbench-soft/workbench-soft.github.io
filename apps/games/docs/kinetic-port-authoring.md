# W07 port authoring

The Inspector exposes the selected part's typed ports and a list of compatible
destinations. Automatic connection preserves the existing default. Explicit
choices distinguish signal IN/OUT, SET/RESET, physical hoist sides, air IN/OUT,
drive ports and suspension points. The scene preview shows compatible endpoints,
the proposed direction and the actual connection geometry. Text reports distance,
range, capacity and actionable rejection reasons.

The workbench rail offers **Connect parts** when at least two parts exist and
connector allowance remains. Connector-free missions and exhausted allowances
leave the rail clear. An active connection mode retains Cancel; Undo or a new
mission restores the action when allowance returns. Precise ports and reasons
remain in Inspector.

## Authority and persistence

`partPorts`, `makeConnection` and `resolveLinkPorts` remain the authority. The UI
does not invent attachment coordinates, bypass budgets or add a protocol. Named
inputs and physical hoist sides retain their existing persisted representations.
Choosing an input first still submits the resolved output-to-input command.
Ambiguous physical-side routing explains the port the existing authority offers.

Nearby gear and rack pairs can snap through the existing `snapMechanical` rule.
Snapping sends one guarded base/part edit and requires a saved result before a
connection. Locked endpoints remain connectable and cannot be moved. Run, Pause,
finished phases, pending edits, unsupported protocol, unavailable local storage,
offline state and viewer roles prevent mutations while leaving port inspection
available. Handlers recheck current state rather than trusting a rendered button.

Shared links use the existing durable command envelope and author-safe history.
Local links use the project's existing atomic saved revision. Pending actions use
`aria-disabled` with guarded handlers so a save does not remove native focus.

## Rendering and performance

Transient choices belong to weakly held editor state. Compatible destinations,
port usage and preview geometry are cached by committed blueprint identity and
the relevant choices. Peer snapshots invalidate these caches. Canvas painting
does not rebuild Inspector DOM, and unchanged control models preserve mounted
elements, focus and scroll position.

`kinetic-port-profile.ts` reports separately measured destination discovery,
initial preview, cached frame geometry and Inspector model costs for 30, 100 and
240 parts. It asserts cache reuse and peer-pose invalidation. Its Node timings
are not physical-device performance claims. Browser acceptance also records
native connection-to-save timings alongside exact command/revision observations.

## Automated acceptance

The full browser and exact-source W07 production suites run fresh disposable
workshops with independent authors. Public controls construct the fixture;
WebSocket observers verify one envelope, one revision and entirely old or new
snapshots. Focused cases cover:

- Explicit RESET and input-first SET, exact Undo/Redo and individual removal.
- Peer input occupancy, refreshed destinations and a stale action sending nothing.
- Exact gear snapping, both physical hoist sides and input-first air hoses.
- Locked anchors, exhausted mission allowance and simulation phase guards.
- Pending focus, unsupported protocol and offline guards; lost ACK, reload and
  exact replay without a duplicate connection.
- Local named connections, one saved revision, exported identity and exact reload.
- Eight viewport sizes, native keyboard focus, touch button activation, complete
  target visibility, 44 CSS px controls, forced colours and WCAG 2.2 AA axe tags.

The native accessibility matrix additionally connects RESET, reverses both edits
and restores the original blueprint at actual 100%, 200% and 400% browser zoom,
forced-colour palettes, increased contrast and reduced motion. This uses the
existing isolated test extension; production contains no extension code.

Browser setup uses public select controls and native Escape to clear an unfinished
connection. Keyboard cases navigate with Tab and native select keys; touch cases
tap the action buttons and use Playwright's public native-select interface. They
do not certify a mobile operating system's picker or keyboard. Screenshots and
computed accessibility trees complement the automated rules; spoken screen
readers and physical devices still require their separate acceptance.

## Release evidence

Local unit, type, lint, architecture and build results, hosted run identifiers,
reviewed screenshots and exact deployed source must be recorded before this
slice is marked complete. The implementation is not a claim that all W07 work
or physical accessibility acceptance is finished.
