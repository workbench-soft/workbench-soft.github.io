# Kinetic: simple main menu and focused workbench

## Product contract (2026-12-12)

Kinetic is a single-player-first construction game. Cooperation is optional
inside a workshop, not a separate mode or a mandatory lobby. The first screen
is a full page menu, not a modal over a running editor.

### Main menu

- Start with four choices: Campaigns, Free workshop, Lessons, Challenges.
- Offer Continue only when there is real saved work. Projects, achievements
  and settings are secondary destinations, not requirements to start playing.
- Choosing Campaigns shows the five independent routes with progress and
  trophies. A player can start or resume any route independently. Inside a
  route, prefer the next unfinished mission and allow completed missions to
  be replayed. Skipped or co-op-ahead missions must not imply earlier credit.
- Lessons can be chosen in any order; use independent practice workshops.
  Guided practice is optional, never a first-visit interruption.
- Free workshop opens an empty independent blueprint with the entire catalog
  available. The technical scene limit remains valid; no mission goal.
- Challenges offer standalone puzzles, generated challenges and community
  missions without the campaign ordering requirement.
- Never initialize physics, a canvas, a socket, or a private room merely by
  viewing the menu. Explicit room, draft and invitation links still bypass it.
- Home is reachable from every workshop. Wait for durable save and a safe
  editing state before leaving; do not discard a design or stop a peer's run.
  Browser Back and direct links must continue to work.

### Workbench hierarchy

1. The canvas and the parts palette are the primary experience. The palette
   is open on a fresh wide-screen session; its mobile button is always visible.
2. In a mission, show only supplied kinds by default, including the remaining
   stock per kind. Exhausted kinds remain visible but cannot be placed.
   Mission inventory is enforced by the same authoritative edit rules online
   and locally. A free workshop has access to every supported kind.
3. The visible editing rail keeps Add parts, direct placement, selection,
   Undo/Redo, Connect parts when relevant, and Run/Reset easy to reach. Display
   the current mission goal compactly. Do not duplicate controls unnecessarily.
4. Inspector starts collapsed on a focused fresh session. One clearly named
   button opens it. Present named sections for construction, connections,
   precision, simulation, project recovery and keyboard shortcuts. A section
   expands inline; avoid chains of dialogs or three-level menus.
5. Context actions (settings of a selected part, compatible connectors,
   backups, invitations) reveal the relevant panel and focus the exact control.
   Do not make a player scroll past unrelated advanced tools to find it.
6. Do not automatically open every panel or hide advanced functionality.
   Respect explicit local panel preferences, keyboard navigation, touch,
   reduced motion, and WCAG 2.2 AA. On small screens, at most one panel
   overlays the board; the main rail remains reachable.

### Optional cooperative campaigns

The host can invite a friend into a private room from the workbench. Personal
campaign completions are independent. If the players have different progress,
offer the earliest missing shared mission in a separate room or continue the
host's current mission; no automatic credit for skipped missions. A valid
shared win awards eligible participants actual mission credit only. Joining,
leaving, or replaying never erases another participant's progress.

### Implementation checkpoints

- M01: standalone menu route and normal Games entry, independent launchers,
  saved campaign resume, optional lessons and generated challenges. Home
  uses the existing durable-save guard. Add menu and route acceptance.
- M02: canonical bare Kinetic route becomes the menu; audit native entry,
  legacy URLs and browser smoke setup so explicit project links still work.
- M03: consolidate in-workshop campaign/explorer entry points, strict
  progression, complete projects/achievement/settings destinations and
  cooperative progress-choice workflow. Preserve community and recovery tools.
- M04: validate focused workbench on 320px phones, tablets and desktop,
  including selection, inventory counts, keyboard-only access, screen readers
  and physical touch. Measure actual novice task success, not just test counts.

This specification supersedes the old default editor-first landing in
[product-flow.md](product-flow.md) and [first-run-experience.md](first-run-experience.md).

### Cross-platform acceptance

Use the same mode names and direct actions on touch and desktop. On a fresh
320px portrait screen, the four primary modes fit in a single vertical list.
Keep interactive targets at least 44px. Browser Back restores menu sections;
Android Back closes a dialog or compact sheet before the guarded Home action.
Native local workshops use the same mission/inventory/physics rules as offline
browser projects. Native room invitation and guided-room parity remain separate
integration work and must not be claimed complete without physical-device tests.

### Canonical entry

The ordinary `/games/kinetic/` address is the menu, including language queries
and section fragments. An explicit room, draft, new or resume query requests
the workshop. The editor shell is an inert template until that request; the
menu never starts the editor, simulation or a socket. The legacy menu address
remains an alias. Both paths use the same menu component. The canonical cached
HTML supports both menu and local-draft routes without changing the offline
worker's scope or adding an extra network redirect.

### 2026-12-14 Mechanical startup screen

- Render a shared, centered Kinetic startup component in the initial HTML of both menu routes and explicit workshop routes. Use a custom pair of meshing gears with opposite rotation and a matching tooth-speed ratio, a quiet branded wordmark and a localized loading status.
- Use only SVG and CSS for the artwork. Use the shared canvas, accent, muted text, typography and spacing tokens. Respect reduced motion and forced colors. Do not add assets, animation libraries, physics, timers for animation or a minimum display duration.
- Keep the startup screen until the actual menu or workshop shell takes over. The existing room and storage status continues after the workshop mounts. A rejected startup import or a 30-second wait exposes a localized reload action instead of an endless animation.
- Verify the initial HTML before scripts execute, narrow and wide centering, reduced motion, status and failure recovery, and removal when the menu mounts. The mounted menu has exactly one screen heading and no leftover startup wordmark. Preserve explicit workshop routing and offline shell behavior.

### 2026-12-14 Contextual part connections

- Show the rail action as a localized, explicit "Connect parts" label. It starts a mechanical or signal connection, not a room connection.
- Omit the entire rail action when fewer than two parts exist, placement is armed, or the mission has no remaining connector allowance. Use the same connection-budget rule as the editor; unrestricted workshops retain the tool.
- Keep Cancel available in an active connection mode, including when the allowance becomes exhausted. Keep transient edit guards and precise Inspector controls unchanged. Undo or a new mission restores the rail action when allowance returns.
- Verify zero-budget and exhausted missions, an unrestricted workshop, the active cancellation path, and visible labels in every supported language. Check the first campaign and connector-enabled workshop in the existing mobile browser suite.

### 2026-12-14 Startup gear mesh and guide clearance

- Replace the decorative trapezoid teeth with sampled 20-degree involute flanks, shared tooth pitch, root clearance and backlash. Use 24 and 18 teeth with the existing pitch radii and opposite speed ratio. Keep the reduced-motion rest pose in mesh.
- Draw two dotted guide arcs behind the gears. Leave the facing sector open on both rings, with no crossing dotted lines or dots inside the teeth.
- Test the complete repeating tooth cycle for outline clearance and verify both continuous animations, their speed ratio and reduced motion in the existing browser smoke. Preserve the startup layout, loading copy and handoff.

### 2026-12-15 Menu keyboard focus

- Keep the home wordmark, page headings, campaign headings and decorative artwork non-focusable. Initial menu loads and campaign progress refreshes must not steal focus.
- When a menu section opens, focus its Back control. When returning, restore focus to the corresponding home mode. Apply the same pattern to campaign paths in the main menu and the workshop campaign browser.
- Keep native keyboard focus indicators and tab navigation on actionable controls. Test initial entry, direct links, keyboard navigation, browser Back, campaign return and responsive menu layouts.
