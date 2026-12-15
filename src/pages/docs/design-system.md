---
layout: ../../layouts/Guide.astro
title: Workbench Soft design system
description: How every Workbench Soft app shares one set of design rules, tokens and component choices across web, Android, iOS, TV and desktop.
---

[Documentation](/docs/) · [App catalog](/apps/)

Every Workbench Soft app draws from one design system. Spacing, type, color, touch targets and component behavior come from a single source, so the apps feel related and stay accessible while each keeps its own look.

## What it is made of

- **Rules.** One design document sets what every screen must meet: an 8 px minimum gap between independent controls, 44 px touch targets (48 on Android), visible keyboard focus, WCAG 2.2 AA contrast, layouts that reflow for long translations and large text.
- **Tokens.** One file in the [DTCG 2025.10 format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) holds every value in three layers. Primitives are raw values, such as the 4 px spacing scale and the palette. Semantic roles give them meaning, such as `layout-control-gap` or `color-accent`. Component roles are the values one component uses, such as `button-radius`.
- **Product themes.** A product may keep its own palette as a theme that maps the same color roles. Lumiere Player uses `lumiereDark`, gold on near black. A theme passes the same contrast checks as the default light and dark themes.
- **Decision guide.** A guide tells people and AI agents which component, container, token and size to pick, with the reason for each. Gaps grow as the relationship between two things weakens. A modal dialog is only for blocking decisions. Text takes a role, such as `body` or `title`, not a bare size.
- **Generators.** Scripts turn the token file into CSS variables, TypeScript constants, Android resources in dp and sp, and Kotlin and Swift constants. Each output carries the source revision and a checksum.

## How an app uses it

1. **Sync.** A command copies the outputs its platforms need into the app's repository, under `design/vendor/wbs/`, together with a copy of the rules and the guide.
2. **Wire.** Web pages import the CSS once at the root and pick a theme with `data-wbs-theme`. Android builds add the resources and the Kotlin constants. iOS reads the Swift constants with Dynamic Type.
3. **Check.** Every build runs an offline check that compares the copy with its manifest. A hand edit, a missing file or a stray local token file fails the build. A second check fails when a file gains a raw color, such as a hex code, instead of a color role; old files may only lose theirs. Data colors and brand art, such as one color per file type or a logo gradient, may be listed as exceptions with a written reason.
4. **Migrate.** Existing screens move to the tokens in small steps. Equal values move first, so nothing changes on screen. Visible changes come with before and after screenshots.

## Shared component roadmap

The next step is a shared component catalog for actions, inputs, menus, dialogs, navigation and feedback. Each component will describe its parts, variants, visual states, keyboard and touch behavior, and the platforms on which it has been tested. An icon button, for example, will keep its full touch target and accessible name even when its label is not visible. A routine editor panel will keep the canvas usable instead of hiding the work.

Components will use the existing semantic tokens for spacing, color, type, shape and motion. Native controls may look appropriate to their platform while preserving the same interaction contract. Planned components are not yet available on every platform. The first catalog generation slice adds machine-readable metadata and a readable index to the shared design snapshot, with separate planned, implemented and verified states. The action catalog defines buttons (primary, secondary, quiet and danger), icon buttons (including toggle) and segmented controls (single and multiple selection), with explicit status for every variant on all seven platform families. The four web button variants are implemented in native HTML with keyboard activation, separate disabled and busy states, and a visible progress message that does not resize the button. The runtime files are distributed through the shared snapshot and its checksum gate; the catalog pins implementation, example and unit-test references. The web library also has shadcn-based React source implementations for Button, IconButton and Dialog. The React adapter uses the same semantic design roles; modal dialogs use Radix for focus management and dismissal instead of implementing those behaviors per app. The shared package, browser acceptance and consumer migrations must pass their release gates before the React controls are reported as verified. The shared React library now has source implementations for both segmented-control variants: single choice uses a named radio group and multiple choice uses independent toggle buttons. The controls use canonical targets, distinguish focus from selection and reflow for long labels; package publication, runtime and visual acceptance remain pending. The next input slice includes shadcn-based React text fields: single-line, multiline, search and password. Visible labels and associated hints and errors remain present, and native editing, required, read-only and disabled behavior stay distinct. These are source implementations awaiting package and runtime acceptance. Other platform implementations are still planned. Product integration and full platform acceptance remain separate steps. Verified entries link to the exact implementation revision, tests and visual/accessibility evidence; a written contract alone does not make a component available.

## Visual language and screen patterns

The visual language defines how every product creates hierarchy: a clear primary task, consistent alignment, meaningful spacing, readable type, purposeful color and predictable motion. Product themes may look different, but they keep the same semantic roles and accessibility requirements. Interfaces must also work with long translations, right-to-left text, large system text and reduced motion.

Shared screen patterns describe how components work together:

- **Navigation and overview:** make the current location and next useful action clear.
- **Search, forms and tables:** preserve context, labels, filters and entered data during errors or updates.
- **Editors:** keep the canvas or work surface primary; tools and inspectors stay compact and dismissible. Reversible destructive edits should be immediately undoable rather than blocked by routine confirmation dialogs.
- **Media players:** make playback the primary action, keep seek and volume understandable, and move secondary controls into discoverable surfaces rather than crowding the player.
- **Settings and onboarding:** explain consequences, teach in context and preserve a safe route back.
- **Feedback:** distinguish empty data, loading, errors and success, with recovery that does not discard work.

Persistent action toolbars and media/editor control clusters use one row where possible and no more than two rows at supported sizes. On narrow screens or with large text, occasional actions move into a named, accessible overflow menu, while essential actions and dismissal remain reachable. Targets and spacing do not shrink to fit. Reviews measure actual rows, gaps and hit areas at layout boundaries and check that every command remains available with supported input methods.

These are shared contracts, not a requirement that every app look identical. Product-specific patterns may compose them while retaining the same interaction, responsive and accessibility guarantees.

Shared UI uses the Lucide icon family and its semantic icon names wherever a matching glyph exists. Native symbols remain appropriate for OS-integrated controls when platform conventions require them. Icon glyphs use the 16, 20 and 24 px size roles; the full 44 px (48 px on Android) interaction target remains separate. Emoji and arbitrary text characters are not substitutes for interface icons.

## Responsive layout and containers

Layouts adapt to the space a component actually has, not just the name of the device. A panel inside a narrow sidebar responds to the sidebar width, while the app shell responds to the available window. Layouts change when their content no longer fits comfortably; fixed phone, tablet and desktop breakpoints are not a substitute for that decision.

Pages keep a consistent content frame with at least 16 px of inline space, usually 24 px and up to 32 px on wider layouts. Reading content stays at a comfortable line length instead of stretching across a desktop screen. Cards and dashboards add columns only while each item remains readable. Forms stay in one column unless short, related fields benefit from sitting together.

Editors keep the canvas primary and collapse secondary panels before they squeeze the work area. Media keeps its intended proportions, and full-bleed visuals do not push controls into unsafe screen edges. Safe areas, browser controls and the on-screen keyboard are part of the available layout space.

Each screen has a clear scroll owner. Nested panels scroll only when they are genuinely independent, and sticky controls never cover the focused field or essential content. Responsive reviews check 320, 390, 768 and 1280 CSS px where supported, plus intermediate widths, fit boundaries, large text, translations, RTL, orientation, keyboard and safe-area states. A single desktop screenshot does not prove that a layout works.

## Motion and feedback

Motion communicates what changed, where it came from and what the person can do next. Small control-state changes use the shortest transitions; menus and bounded panels use a slightly longer transition; larger context changes remain brief. Motion never delays an action or hides its result.

Loading feedback reflects real work: determinate progress is used only when progress can be measured, while unknown-duration work uses an honest busy state. Existing content stays visible when it is safe to do so, and errors that need action remain available until resolved.

Reduced-motion settings remove nonessential movement without removing state changes, focus, progress or confirmation. Transitions can be interrupted by new input, and the latest user action always wins. Interface motion avoids decorative loops, surprise bounce and layout shifts.

## Component states

A control's state is made from independent dimensions. Focus, selection, hover, press, disabled, busy and validation can coexist when their meanings differ. A selected control can still receive keyboard focus; an invalid field keeps its error message when focused; a busy action prevents duplicate activation without losing its name or focus.

Disabled and read-only are different. Disabled controls cannot be activated. Read-only values remain available to inspect, focus and copy. Pressed is temporary feedback during activation; selected is a persistent choice. Empty content, loading, an operation error and success are different outcomes and each provides the right next step.

State must be understandable beyond color alone. Focus remains visible, errors are associated with their fields, busy and progress states are announced once, and overlays return focus to a sensible control when dismissed.

## Runtime performance

The interface acknowledges direct input promptly, even when the complete action needs network or background work. A busy state appears while the operation continues, and progress is shown only when it reflects measurable work. Animation and scrolling stay responsive on the devices the product supports.

Rendering updates only the affected region where practical. Images and media reserve their space before loading, large collections use virtualization when measurement shows it is needed, and hidden canvases or decorative animations stop doing unnecessary work.

Performance is measured on representative supported hardware, including a constrained device, with realistic data and longer sessions. Reviews record input response, frame stability, long tasks, memory growth and layout movement. Each product sets its own startup and network budgets; a fast-looking loading animation is not evidence of a fast result.

## Typography and content density

Text uses semantic roles for captions, labels, body copy, headings and display content. Each role keeps its size and line height as text scales; interfaces do not shrink type to fit a dense screen. Fonts must support the languages a product ships, with reliable fallbacks for missing glyphs.

Comfortable density is the default. Compact layouts are reserved for genuinely dense data and save space through structure, filters and progressive disclosure, not smaller text, controls or hit targets. Spacious layouts may use larger gaps for reading and focus. Density changes do not alter the meaning or accessibility of a component.

Long-form content stays at a readable line length, numeric values align for comparison, and essential labels wrap instead of disappearing behind ellipses. Reviews include large text, long translations and right-to-left layouts.

## Themes and product identity

Products may keep a distinct brand palette, but it must map the same semantic roles: canvas, surfaces, text, borders, accent, focus and status. Themes cannot change shared control sizes, spacing, typography roles, focus geometry or interaction behavior. Each theme is checked for contrast across real component states, not just color swatches. System appearance and platform high-contrast settings remain respected, and switching themes must not discard the current task.

## Design review and evidence

Design reviews compare the same real task before and after a change, at the same platform, viewport, theme, locale and text scale. Reviews consider task clarity, hierarchy, token and component reuse, readable density, interaction states, responsive behavior, accessibility, motion and product identity.

Findings are prioritized by their impact: a blocked task or critical accessibility failure is a blocker; a major obstruction or lost work is high; repeatable friction is medium; localized polish is low. A screenshot alone does not prove that an interaction works. Verified changes need exact-revision visual evidence, relevant tests and a successful real-flow check. A review does not average away a failed accessibility or responsive dimension.

## How shared components evolve

New shared components and tokens must solve a real reusable need that existing contracts cannot meet. A visual preference alone does not justify another variant. Shared assets move through proposal, acceptance, implementation, verification and, when necessary, deprecation and retirement. A deprecated component or token has a documented replacement and migration path; identifiers are never recycled. Platform support remains explicit, so a component verified on one platform is not automatically treated as verified everywhere.

## How it changes

A change starts in the token file or the rules, not in an app. The same change must update the decision guide and this page. Apps then pick up the new revision through a sync, one small update per app, and each update must pass the app's own checks before it ships. Updates will use immutable source revisions, compatibility notes and reproducible snapshots. A rollback will restore a previous verified snapshot rather than edit generated files by hand.

## Where it stands

Lumiere Player is the pilot. Its web and TV screens read the shared spacing and the `lumiereDark` colors, and its Android screens read the shared spacing. The rest of the catalog follows in waves: web apps first, then native apps, then sites and tools.
