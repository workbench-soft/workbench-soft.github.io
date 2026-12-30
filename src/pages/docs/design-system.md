---
layout: ../../layouts/Guide.astro
title: Workbench Soft design system
description: How every Workbench Soft app shares one set of design rules, tokens and component choices across web, Android, iOS, TV and desktop.
---

[Documentation](/docs/) · [App catalog](/apps/)

Every Workbench Soft app draws from one design system. Spacing, type, color, touch targets and component behavior come from a single source, so the apps feel related and stay accessible while each keeps its own look.

[Browse the design catalog](/docs/design-system/catalog/)

## What it is made of

- **Rules.** One design document sets what every screen must meet: an 8 px minimum gap between independent controls, 44 px touch targets (48 on Android), visible keyboard focus, WCAG 2.2 AA contrast, layouts that reflow for long translations and large text.
- **Tokens.** One file in the [DTCG 2025.10 format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) holds every value in three layers. Primitives are raw values, such as the 4 px spacing scale and the palette. Semantic roles give them meaning, such as `layout-control-gap` or `color-accent`. Component roles are the values one component uses, such as `button-radius`.
- **Product themes.** A product may keep its own palette as a theme that maps the same color roles. Lumiere Player uses `lumiereDark`, gold on near black. Paint’s canonical `paintDark` theme (`paint-dark` on the web) retains its warm charcoal, gold and cream palette with higher-contrast outlines and a distinct cream focus ring. Paint’s React export dialog now selects this theme and uses the shared Checkbox for aspect-ratio and transparency and native Select for the image format; editor-wide migration and production acceptance remain separate steps. Every theme passes the same contrast checks as the default light and dark themes.
- **Decision guide.** A guide tells people and AI agents which component, container, token and size to pick, with the reason for each. Gaps grow as the relationship between two things weakens. A modal dialog is only for blocking decisions. Text takes a role, such as `body` or `title`, not a bare size.
- **Generators.** Scripts turn the token file into CSS variables, TypeScript constants, Android resources in dp and sp, and Kotlin and Swift constants. Each output carries the source revision and a checksum.

## How an app uses it

1. **Sync.** A command copies the outputs its platforms need into the app's repository, under `design/vendor/wbs/`, together with a copy of the rules and the guide.
2. **Wire.** Web pages import the CSS once at the root and pick a theme with `data-wbs-theme`. Android builds add the resources and the Kotlin constants. iOS reads the Swift constants with Dynamic Type.
3. **Check.** Every build runs an offline check that compares the copy with its manifest. A hand edit, a missing file or a stray local token file fails the build. A second check fails when a file gains a raw color, such as a hex code, instead of a color role; old files may only lose theirs. Data colors and brand art, such as one color per file type or a logo gradient, may be listed as exceptions with a written reason.
4. **Migrate.** Existing screens move to tokens in small steps. A CSS codemod checks a reviewed pixel value against the app’s pinned token and previews the equivalent substitution. Teams compare rendered geometry before and after. Visible changes come with screenshots.

## Shared component library

The shared action menu keeps secondary commands in a keyboard-accessible list. The adaptive toolbar keeps required commands visible and moves secondary commands into the menu as space narrows. Try both in the [design catalog](/docs/design-system/catalog/components/menu/#preview).

The shared web library, `@workbench-soft/web-ui`, adapts shadcn/ui source components to Workbench Soft design tokens. It uses native HTML where native behavior is sufficient and Radix primitives where focus management and other complex interactions require them. Consumer apps use a versioned package rather than separate copies of the components.

[Version 0.9.0](https://github.com/workbench-soft/workspace/releases/tag/web-ui-v0.9.0) is published after the [main package checks](https://github.com/workbench-soft/workspace/actions/runs/49731527198) passed, with a verified archive, manifest and SHA-256 checksum. It includes Button, IconButton, Dialog, SegmentedControl, TextField, Checkbox, RadioGroup, Switch, Select, SearchableSelect and Card. All 55 package tests passed. Paint and the catalog previews now use [Version 0.34.0](https://github.com/workbench-soft/workspace/releases/tag/web-ui-v0.34.0). Publication does not establish consumer adoption, physical-device acceptance or native platform support.

The React Dialog confirmation variant now has a documented safe-choice composition and dedicated browser regression source. The application focuses Cancel or Keep when the dialog opens and commits destructive work only after explicit confirmation. Dismissal does not commit the action. The updated package is published; product-specific rendered acceptance remains open.

The Checkbox contract defines binary and mixed (select-all) variants, including the full label target, Space activation and accessible checked or mixed states. Both variants now have React source implementations using native HTML checkboxes. RadioGroup now has React source implementations for vertical and wrapping horizontal layouts, with a visible group label, individual option labels, full targets, native keyboard and form behavior, and associated validation. Switch now has a React source implementation for immediate settings with a stable label, native switch semantics, focus-preserving busy state and associated failure feedback. The application owns recovery of the previous value after a failed update. These inputs are included in the verified 0.9.0 release; product-specific rendered acceptance remains open. Select defines native and searchable variants for choosing one value from a closed set. The native variant uses the platform picker; the searchable variant separates the query and highlighted option from the committed value, restores trigger focus after Escape or selection, preserves the destination of Tab and outside activation, and distinguishes no matches, loading and failure. The native Select variant now has a React source implementation with associated labels, guidance and errors, controlled selection, required validation and no silent replacement when options change. The searchable Select variant now has a React source implementation with an anchored nonmodal popup, explicit selection, localized search and result feedback, and a native form-validation proxy. Local React, accessibility and responsive-layout checks have been exercised and the package is published; full platform acceptance remains unverified.

Use a flat or raised React Card to group related content. The interactive React variant adds a visible primary link for navigation or a button for a command. Supporting controls keep their own keyboard targets. All three variants use the shared panel spacing. Product and native platform acceptance remain part of the rollout.

React Tooltip adds a short description to a labeled control. It appears on keyboard focus and pointer hover, stays open while the pointer is over the message, and closes on Escape. Use visible text for instructions people need to act. [Web UI 0.11.0](https://github.com/workbench-soft/workspace/releases/tag/web-ui-v0.11.0) includes Tooltip and the interactive Card.

React Tabs switches between sibling panels in a named region. In manual mode, arrow keys move focus and Enter or Space opens the focused panel. Use automatic activation when every panel is immediately available. Labels wrap at narrow widths, and right-to-left interfaces can set the matching arrow order. The source implementation is included in the Web UI 0.12.0 candidate.

React Alert implements four variants: info, success, warning and danger. Each keeps meaningful status text visible near the task, with a distinct decorative icon and an optional native corrective action. The alert itself is not a tab stop. Static alerts do not interrupt screen readers; dynamic messages use a stable polite or urgent message region. [Web UI 0.13.0](https://github.com/workbench-soft/workspace/releases/tag/web-ui-v0.13.0) includes all four variants and is published with matching archive, manifest and SHA-256 proof. Main checks and product-level acceptance remain separate.

React Popover anchors a bounded, non-modal surface to a named trigger while the underlying work stays visible. The information variant keeps focus on the trigger; the interactive variant moves focus into the surface and offers an explicit close control. Escape, outside activation and the close control dismiss it and restore focus. Web UI 0.21.0 includes both variants; package publication and native platform acceptance remain separate.

Android and iPhone apps have shared Compose and SwiftUI sources for each component in the [design catalog](/docs/design-system/catalog/components/). Both sets compile. Checks on real devices and with screen readers are still open, so the catalog lists them as implemented and not yet verified.

A sheet holds tools beside visible work, and a panel keeps a secondary view next to the main content. A list row, a toast and an empty state cover lists, short confirmations and missing content. Desktop and games use the web components. TV uses the web or Android ones.

Use the single-open Accordion to reveal sections in a list. Opening one section closes the previous one. Activating the open header closes it. The web and Android View adapters expose the current state on each header. Compose and SwiftUI sources follow the same rules. The app holds the open section and supplies the localized state names. Device acceptance remains open.

Expo apps get React Native controls for each component in the catalog. The shared Expo Date Picker lets a person choose a date or jump directly to a month or year. It keeps large-text layouts scrollable and preserves the previous value when the picker closes without a selection. It can also return a whole month from one press and close the dates outside an allowed period.

A few choices can show as one joined group or as separate chips. Chips suit longer labels and more choices, and a check mark shows the chosen one beside its color. A search field may hide its label from sight. Its name is still read aloud and a search icon shows.

### Draggable scrollbar

On Android, swipe a long list to reveal the FastScroll thumb. Drag it to jump to the middle or either end. The thumb fades after 1.5 seconds so you can tap the row underneath. Short lists need no thumb. On iOS and desktop browsers, use the built-in scrollbar.

FastScroll belongs on the scrolling container. Rows keep their own selection gestures and actions. Use the theme accent for the thumb and keep it clear of fixed controls.

## Documentation from source

The documentation is designed as one reference for both people and AI agents. It belongs here, inside the Workbench Soft documentation, not on a separate website.

- **Token values:** DTCG 2025.10 is the single editable source of typed values, aliases and theme modes. The token rationale explains why to choose a semantic or component role rather than a raw value. The source generator produces Markdown and JSON references with resolved values and aliases.
- **Component rationale:** authored guidance belongs next to the implementation. It explains when to use a component, when an alternative is better, how to compose it and how its accessibility and input behavior work.
- **Generated facts:** the documentation pipeline is specified to derive public exports, import paths, API types, examples, token references and source revisions from code. The structured DSDS documentation references DTCG values instead of defining a second token system.
- **Publication:** the same reviewed, versioned documentation snapshot is intended to serve the agent catalog and public component and token pages. Public output excludes private implementation details and is built without private credentials.

For example, use a semantic control-gap role between independent controls rather than choosing an arbitrary margin. Use a segmented control for related persistent choices, not a row of unrelated commands; its keyboard, focus and selection behavior must remain available when labels wrap.

The token inventory generator, component metadata catalog and source-owned component export discovery exist. The documentation source now includes a check against the immutable [DSDS 0.21.2 schema](https://designsystemdocspec.org/v0.21.2/dsds.bundled.schema.json), plus a check that each token entry references the correct DTCG path and type without duplicating its value. Successful schema validation alone does not verify the UI or platform support. The shared React library's source now derives exact TypeScript signatures and supporting declaration context from its compiled public types, and rejects missing or undocumented exports. These facts are an intermediate inventory, not yet rendered API pages. The source generator now also joins canonical component and pattern contracts with token entries into one DSDS graph, retaining usage guidance, anatomy, accessibility, exact token dependencies and per-variant platform status. Its validation is part of the source repository's checks. The design catalog now links to exact React import paths, TypeScript signatures and source guidance from the verified Web UI 0.34.0 package. The generator now emits a versioned snapshot for the public catalog. It includes token values, accessibility guidance, platform status for each variant, and the published React API. The catalog now shows component and token details. Component pages include interactive previews of the published Web UI package in light and dark themes. After each deployment, a check compares the live catalog with the published snapshot. Automatic snapshot proposals run after each passing source check once their access key is set.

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

Products may keep a distinct brand palette, but it must map the same semantic roles: canvas, surfaces, text, borders, accent, focus and status. Themes cannot change shared control sizes, spacing, typography roles, focus geometry or interaction behavior. In the Expo, Compose and SwiftUI controls, a product may map the corners of its buttons, cards, dialogs and fields to one of the shared radius steps, so its shape stays its own. Each theme is checked for contrast across real component states, not just color swatches. System appearance and platform high-contrast settings remain respected, and switching themes must not discard the current task.

## Design review and evidence

Design reviews compare the same real task before and after a change, at the same platform, viewport, theme, locale and text scale. Reviews consider task clarity, hierarchy, token and component reuse, readable density, interaction states, responsive behavior, accessibility, motion and product identity.

Findings are prioritized by their impact: a blocked task or critical accessibility failure is a blocker; a major obstruction or lost work is high; repeatable friction is medium; localized polish is low. A screenshot alone does not prove that an interaction works. Verified changes need exact-revision visual evidence, relevant tests and a successful real-flow check. A review does not average away a failed accessibility or responsive dimension.

## How shared components evolve

New shared components and tokens must solve a real reusable need that existing contracts cannot meet. A visual preference alone does not justify another variant. Shared assets move through proposal, acceptance, implementation, verification and, when necessary, deprecation and retirement. A deprecated component or token has a documented replacement and migration path; identifiers are never recycled. Platform support remains explicit, so a component verified on one platform is not automatically treated as verified everywhere.

## How it changes

A change starts in the token file or the rules, not in an app. The same change must update the decision guide and this page. Apps then pick up the new revision through a sync, one small update per app, and each update must pass the app's own checks before it ships. Updates will use immutable source revisions, compatibility notes and reproducible snapshots. A rollback will restore a previous verified snapshot rather than edit generated files by hand.

## Where it stands

Lumiere Player is the pilot. Its web and TV screens read the shared spacing and the `lumiereDark` colors, and its Android screens read the shared spacing. The rest of the catalog follows in waves: web apps first, then native apps, then sites and tools.
