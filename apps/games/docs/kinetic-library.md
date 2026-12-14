# Kinetic Studio: searchable parts library

The parts library is a Preact component inside the existing Astro workshop.
Search by part name, identifier, category, material, purpose or curated
synonym. Search ignores case, accents and punctuation. Select a category or
enable Available only to hide exhausted parts. Mission-restricted parts
remain hidden until Show unavailable parts is enabled; revealing them does
not permit placement or grant stock. Available kinds come first.

In a free workshop, All parts groups the catalogue into independently
expandable families: Balls, Planks & tracks, Blocks & weights, Motors & drives,
Mechanical linkages, Electricity, Air & magnets, Targets & containers, and Toys.
Each heading counts its matching parts; groups with no matches are hidden.
Groups start expanded, and Collapse all or Expand all changes them together.
Part buttons keep one height across every open family, as in the single grid.
Search and filter changes reopen matching groups. Stock updates retain the
current disclosures and keyed tiles; availability ordering applies within each
family. Basic parts, lesson, mission, favorites and recent collections retain
their compact ordering.

To build without mission-specific stock limits, use Free workshop below
the restricted task parts. Switching still requires confirmation because it
replaces the shared blueprint. Choose a part, then click/tap the scene or drag
it there; the Place button in the panel rail also places it at the visible
centre without opening Inspector. The library explains temporary edit
restrictions and refreshes when the room or save state becomes ready.

A newly chosen blank workshop starts with eight familiar Basic parts, with
ball and ramp first. Select Show all parts to reveal the entire catalogue in
one action. Typing a search in Basic parts automatically switches to All parts,
so advanced parts are never silently excluded by the starter collection.
The eight previews use recognizable silhouettes and material details matching
actual part geometry. Basic parts keeps search visible and groups category,
collection, availability and repeat placement in Filters and placement options,
closed initially. Full collections keep their options visible. The same controls
retain their identity when searching or changing scope.
Basic parts can be selected in any free workshop. After placement is confirmed
in a mission or free workshop, the new part is selected for moving or rotating.
Use Keep adding the same type in a free workshop to repeat placement for the
current editor session. Guided practice retains its lesson behavior.
The first blank workshop also suggests Ball and then Ramp in the placement
rail. These shortcuts choose a part for normal placement; they do not add
anything automatically. The Ramp shortcut previews a suitable position below
the ball when visible; Place or Enter confirms that position. Click or tap
elsewhere for manual placement. A changed draft or hidden suggestion restores
ordinary centre placement. At canvas widths up to 380 CSS px, the rail
shares its space between history, panels and the active shortcut without
clipping the translated labels or reducing the 44 px targets. They disappear after the initial two-part build.
Keyboard activation of a library tile moves focus to the canvas so Enter
can place the selected type without traversing the full catalogue.

Filters are local to the current editor and do not change the shared
blueprint, selected placement tool or the inventory. The server continues
to validate all placement requests. The library keeps its keyed controls
and local filter state when another player changes the inventory.

The inspector puts placement, selection, movement, rotation and basic edit
controls in the first expandable group. All sessions start with only that
group open. Connections, precision, simulation inspection, project recovery
and keyboard shortcuts are independently expandable, with visually separated
headers. Save status remains visible. On normal desktop heights the open
group scrolls within the inspector so the other section headings stay in view;
short screens and three or more open groups use natural scrolling.
Opening groups never changes the blueprint.
Mission libraries show remaining task stock, illustrated part buttons and
a placement hint and a single Find or filter parts disclosure, closed by
default, so the illustrated stock appears without a search form taking up the
sheet. Search, category, collection and availability remain inside that
disclosure. About retains descriptions
and favorites; advanced filters and Free workshop remain available. Show all
task parts resets active filters or collections without editing the mechanism.
When the scene contains at least two parts, Connect is available next to Parts
and Inspector unless placement is armed. Click or tap the two compatible parts;
Cancel returns to selection, including when editing is blocked. Keyboard
activation opens Inspector → Connections and focuses the part picker, so the
same connection can be created using native selections without the canvas.
After choosing a source, a check in a circle marks a part that can connect
directly; a diamond marks a destination requiring a precise port choice.
The notice explains these symbols and counts the distinct compatible parts.

The workbench also suggests compatible next parts for a confirmed selection.
Place a **Motor wheel**, choose **Add Small pulley**, then choose **Connect
belt to Motor wheel**. The suggested pulley is placed apart from the wheel
so there is room for the belt. Select **Run** to see the belt transfer
rotation. Part suggestions respect mission stock and connector allowances.
The suggestion remains visible while dragging the selected part, and its
buttons take effect only after the drag ends.
The Fit all control closes an overlapping compact sheet and frames the scene
after the canvas settles. Entering canvas connection mode also reframes an
offscreen mechanism, including mission goal markers and labels, or a scene
previously covered by a compact sheet. When everything is already visible,
Connect preserves the existing camera. Fit selection only frames selected
parts; it does not include unrelated targets.
The clicked source also becomes the inspector selection. Connection validation
and existing library and inspector controls are unchanged.
Header invitations, saved-blueprint shortcuts and tutorial Show automatically
open their containing groups and focus the requested control.

The editor supplies a derived inventory snapshot, and the adapter skips
rendering when the snapshot and editing state are unchanged. Canvas, physics,
3D rendering and WebSocket transport remain independent of Preact.

Favorites and recent parts persist locally. About opens part details for
touch and keyboard users, including the part's purpose, material and default
dimensions. Closing About returns focus to its button and preserves the
catalogue scroll position. Click, keyboard, touch and drag-and-drop placement
retain their server checks.

The library implements the discovery portion of U02/E01. The placement
preview adds native angle controls, transformed ghosts and placement at the
visible scene centre. The expanded browser acceptance covers discovery,
unavailable inspection, keyed focus/selection,
stock updates and responsive native controls. Actual-catalogue measurements
and a clearly labelled synthetic DOM stress fixture inform whether future
virtualization is needed; a local unit pass is not browser acceptance.

See [W07 U02 library discovery](kinetic-library-discovery.md) for metadata
provenance, defaults, performance methodology and acceptance requirements.
See [placement preview](kinetic-placement-preview.md) for placement input,
confirmation, cancellation and angle behavior.

## Task stock first

The task inventory summary and illustrated part tiles take priority over
catalogue metadata. The redundant unfiltered result count is announced
without taking visible space; filtered results and empty-state messages
remain visible. On narrow panels the preview height is reduced while keeping the part name and stock count visible. About shows dimensions.

On portrait phones the task sheet uses more of the available height and
compact horizontal part cards put the picture beside the name and stock.
The existing notice and simulation clearance is retained. Closing the sheet
returns to the mechanism. The focused browser acceptance checks the first
enabled illustrated tile at both 320 × 640 and 390 × 844 without scrolling.

Single-part missions use a full-width illustrated row. The stock summary
supplies the placement instruction; secondary catalogue counts appear only
when filtering. The free-workshop action and editing guard remain available.
