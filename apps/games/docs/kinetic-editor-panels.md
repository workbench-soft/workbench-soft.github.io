# Kinetic W07: responsive editor panels

## Release notes

This U01 slice adds collapsible, resizable desktop sidebars and a compact panel
presentation for Parts and Inspector. The layout uses Preact while preserving
the existing editor islands and canvas. Panel changes are local UI operations;
they do not edit the shared design or change a blueprint or room protocol.
At high browser zoom on short, narrow screens, scroll the mission editor vertically to reach the objective, mission reset and simulation controls.

### Desktop controls

Above 850 CSS pixels, Parts and Inspector start at 220 px and 225 px. Parts can
resize from 180–360 px and Inspector from 220–420 px, subject to available space.
The layout reserves at least 320 px for the canvas and 8 px for each open panel's
separator. A narrower viewport temporarily compresses effective panel widths
without overwriting preferred widths. Explicit resizing keeps the other open
panel at its current effective width.

Use the Parts and Inspector buttons to toggle a panel, its Close button to
collapse it, or drag its separator to resize. These controls do not require hover.
A focused separator also supports:

| Key                  | Action                                                                   |
| -------------------- | ------------------------------------------------------------------------ |
| Left / Right         | Move the separator by 10 px; right expands Parts, left expands Inspector |
| Shift + Left / Right | Move the separator by 40 px                                              |
| Home / End           | Set the minimum / currently available maximum width                      |
| Enter                | Collapse the panel                                                       |
| Escape during a drag | Cancel the resize and restore its starting widths                        |

Pointer release saves the completed resize. Pointer cancellation, lost capture,
window blur or a viewport change cancels it without saving intermediate widths.
Keyboard resizing saves immediately. A cancelled pointer session cannot later
commit when its pointer is released.

### Compact layouts

At 850 CSS pixels or narrower, one panel or neither panel is open. Panels use a
side column when the workspace is at least 600 pixels wide. On narrower screens
the panel docks below the canvas. Both placements reserve room for the canvas,
including when the catalog expands or the on-screen keyboard opens.

Close a sheet with Back to mechanism, its toggle, Escape, Android Back or a
downward swipe of at least 60 px on its grip. The swipe must be
predominantly vertical. Short or cancelled swipes restore the sheet; scrolling
its content does not dismiss it. Reduced motion disables the sheet transition.

Clicking or tapping a part tile arms placement, closes the compact library and
focuses the canvas. Native library dragstart keeps the panel and source tile
open so HTML drag/drop can finish. Choosing a tile alone does not place a part.

On a phone in a mission, Parts opens with a vertical strip of part icons and
remaining counts on the left. The information button opens the description. In a
free workshop, the compact list includes familiar, recent and favorite parts.
Expand the catalog explicitly for search and filters. After choosing a part,
tap or drag on the board and release to place it, or use the × button to cancel.

On compact screens, goals start collapsed on a fresh device. On a narrow board,
the collapsed header shows progress without repeating the mission title. Its arrow
toggles a scrolling description, hints and checkpoints, and the device remembers
this choice. On short landscape screens, goals sit beside the view controls.
Between 600 and 759 CSS pixels wide, Fit all stays visible and the other view
actions are available from More when the panels are closed.

A tap on a visible compatible connection endpoint uses that
endpoint. When several endpoints are near the tap, choose one in Inspector.
Drag on an empty area to pan. A second finger takes control of the camera
without saving the interrupted move. The focused phone header retains successful
connection status for assistive technology without duplicating it visually.
On compact layouts, one accessible primary button runs, pauses or resumes the
simulation in place; Step and Reset remain independent. On narrow boards, Step
has an accessible icon and the preview uses a check or cross rather than a
technical readout. Dimensions and angle remain in Inspector.

### Preferences, state and focus

Desktop widths and collapsed states persist on the current browser. The open
compact sheet is transient and resets on reload or a desktop/compact transition.
Neither setting is shared with room peers. Empty or malformed preferences use
defaults; denied or full storage leaves controls usable for the current session.

Panel updates retain the same canvas, GPU sibling, island roots and form nodes.
Selection, library search, open details, scroll offsets and unapplied precise
edit drafts survive collapse and responsive transitions. Opening a panel focuses
its heading; closing returns focus to its toggle. If a viewport change hides a
focused panel or separator, focus returns to that panel's toggle. Saved-blueprint
and private-invitation actions reveal the inspector before focusing their content.

## Verification and limits

The starting source is `d8b3ee2263f3da23e262ecc6d09611f9d78eb0e0`.
Local validation passes **262 test files / 1,841 tests**, type checks, lint and
the production build, plus formatting and both architecture checks.
Hosted browser runs, inspected screenshots and exact-source production
acceptance are recorded in the [status ledger](../../../specs/kinetic-studio/08-status.md).
The local Kinetic entry script grows from 430,685 to 443,015 bytes (+12,330 bytes); gzip
grows from 110,650 to 114,800 bytes (+4,150 bytes, 3.75%).

Focused unit coverage checks bounded layouts, preferences, keyboard and swipe
rules, pointer identity, cancellation and cleanup. Browser scenarios cover
for persistence, peer isolation, stable nodes/drafts, native pointer/touch input,
focus/reveal behavior, six desktop/mobile viewports, 320 px reflow and short views.
These scenarios run in the full browser suite and the W07 production workflow;
the ledger distinguishes pending checks from accepted release evidence.

The application accommodates visual viewport height and offset changes, including
space that may be reduced by an on-screen keyboard. Short-viewport emulation does
not establish physical-device on-screen keyboard behavior. The 320 px viewport is a reflow
equivalent, not acceptance of actual 200% browser zoom or 400% browser reflow.
Physical-device touch, mobile browser/keyboard behavior, real screen readers and
the complete browser zoom matrix remain for W13/W15 acceptance.

## Remaining W07 scope

W07 remains partial: multi-selection and atomic group operations, copy/paste and
alignment, author/revision-safe undo/redo, remaining endpoint/rotation tools,
simulation step/speed/trace/replay, and complete keyboard/touch/device acceptance.
The 30-part construction and 100-part save/export/restore/group/undo scenarios
remain open. Group/history work needs compatible W02/W09/PRG-S02 contracts;
local project flows remain coordinated with W10/PRG-S08.
