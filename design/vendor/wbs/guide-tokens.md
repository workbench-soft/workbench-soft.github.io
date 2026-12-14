# Which token, and why

Every agent MUST pick tokens from this page by role, and MUST read the reason before it bends one. Values are logical px; Android MUST map dimensions to dp and type to sp, iOS to points with Dynamic Type. Names MUST appear as `--wbs-<name>` in CSS, `wbs_<name>` in Android resources and `WbsTokens.<name>` in Kotlin and Swift.

## Why a 4-unit scale

The spacing scale MUST stay on multiples of 4: 0, 4, 8, 12, 16, 24, 32, 48, 64. Each step is big enough to see, so two neighbours always look clearly different, and 4 divides every common screen density without blurry half pixels.

## Layout gaps: how far apart

An agent MUST choose the gap by the relationship between the two things, not by the space left. Distance tells the person what belongs together (proximity), so the gap grows as the relationship weakens.

| Token                          | Value    | Use between                                  | Why                                                 |
| ------------------------------ | -------- | -------------------------------------------- | --------------------------------------------------- |
| `spacing-xs`                   | 4        | An icon and its label, a value and a unit    | They read as one thing                              |
| `layout-control-gap`           | 8        | Two independent controls                     | The minimum that stops a mis-tap on the neighbour   |
| `layout-group-gap`             | 12       | Groups of related controls                   | Visibly more than 8, so groups separate at a glance |
| `layout-section-gap`           | 16       | Sections of a panel or form                  | A new topic starts                                  |
| `layout-region-gap`            | 24       | Major regions: sidebar, canvas, toolbar      | The layout's skeleton is clear before any detail    |
| `spacing-2xl` to `spacing-4xl` | 32 to 64 | Page margins and hero blocks on wide screens | Wide screens need air; MUST shrink on narrow ones   |
| `spacing-none`                 | 0        | Joined segments, continuous surfaces only    | Anywhere else zero makes two controls one target    |

## Padding: how much room inside

Padding MUST be at least the gap between the container's children. The reason: when the inside is tighter than the outside, content looks like it belongs to the neighbour.

| Token                          | Value | Use for                   | Why                                        |
| ------------------------------ | ----- | ------------------------- | ------------------------------------------ |
| `component-panel-padding`      | 16    | Cards, panels, sheets     | Matches the section gap inside             |
| `layout-panel-padding-minimum` | 12    | Compact panels on phones  | The floor; below it text touches the edge  |
| `component-dialog-padding`     | 24    | Dialogs                   | A dialog is a region of its own            |
| `component-button-gap`         | 8     | Icon to label in a button | Same as a control gap, reads as one button |

## Size: how big to touch and see

Interactive size MUST come from the hand and the eye, not from the layout.

| Token                        | Value | Use for                           | Why                                        |
| ---------------------------- | ----- | --------------------------------- | ------------------------------------------ |
| `size-control-minimum`       | 44    | Every tap or click target         | WCAG 2.2 and Apple; about a fingertip      |
| `size-android-touch-minimum` | 48    | Every Android target              | Material guidance; Android users expect it |
| `size-icon-small`            | 16    | Inline with caption or label text | Matches the text's x-height                |
| `size-icon`                  | 20    | Icons in buttons and list rows    | Clear at arm's length beside 14 to 16 text |
| `size-icon-large`            | 24    | Standalone icons, toolbars        | Recognisable without a label nearby        |

An icon smaller than its target MUST keep the full target around it; the reason is that the person aims at the space, not the glyph.

## Type: which role

Text MUST take a role, not a size. Roles keep hierarchy when a platform scales text, and each step is far enough from the next to read as a different level.

| Role            | Size/line | Use for                                 | Why                                           |
| --------------- | --------- | --------------------------------------- | --------------------------------------------- |
| `caption`       | 12/16     | Timestamps, hints, metadata             | Secondary; MUST NOT label a primary control   |
| `label`         | 14/20     | Buttons, tabs, field labels, table rows | Compact but legible on every control          |
| `body`          | 16/24     | Reading text, descriptions, inputs      | The size browsers and phones treat as default |
| `heading-small` | 20/28     | Card and panel titles                   | One step above body                           |
| `heading`       | 24/32     | Section titles                          | Starts a new part of the page                 |
| `title`         | 32/40     | Screen title, one per screen            | Answers "where am I"                          |
| `display`       | 40/48     | Marketing and empty-state heroes        | Rare; it competes with everything else        |

Line height MUST stay at the paired value; the 1.33 to 1.5 ratio keeps long lines readable and stops wrapped labels from colliding. Weight MUST carry emphasis inside a role: regular 400 for text, medium 500 for labels, semibold 600 for headings, bold 700 only for short emphasis.

## Color: which role

Color MUST come from a semantic role, so a product theme MAY swap the palette while meaning and contrast stay.

| Role                           | Use for                          | Why                                                         |
| ------------------------------ | -------------------------------- | ----------------------------------------------------------- |
| `canvas`                       | The app background               | The base every surface sits on                              |
| `surface`                      | Cards, panels, sheets            | One step off the canvas groups content                      |
| `raised`                       | Popovers, menus, dialogs         | Above surfaces; pairs with an elevation                     |
| `text`                         | Primary text and icons           | Highest contrast on every surface                           |
| `muted`                        | Secondary text                   | Still meets 4.5:1; MUST NOT hold the only copy of key info  |
| `border`                       | Field outlines, dividers         | Meets 3:1 for non-text UI, so fields stay findable          |
| `accent`, `on-accent`          | The primary action and selection | One accent keeps the next step obvious                      |
| `focus`                        | The keyboard focus ring          | Distinct from accent so focus stays distinct from selection |
| `success`, `warning`, `danger` | Status, with an icon or word     | Color-blind people MUST get the same message from the text  |

## Product themes

A product MAY keep its own palette only as a theme in `design/tokens.json`: a `semantic.color.<product>Dark` or `<product>Light` mode that maps every role above. The reason: the roles, contrast checks and adapters stay shared, so a product keeps its look without a second token source. The page MUST select it with `data-wbs-theme="<product>-dark"`; Kotlin and Swift MUST read the `<product>DarkColor*` constants. Lumiere is the first: `lumiereDark`, gold accent on near black, white focus to match its TV focus pill.

## Shape, depth and motion

Radius, elevation and motion MUST signal what a thing is and how it behaves; they MUST NOT be decoration.

| Token                                 | Value  | Use for                             | Why                                                 |
| ------------------------------------- | ------ | ----------------------------------- | --------------------------------------------------- |
| `radius-small`                        | 4      | Badges, chips inside controls       | Softens small shapes without making them blobs      |
| `radius-control`                      | 8      | Buttons, fields                     | Reads as touchable                                  |
| `radius-panel`                        | 12     | Cards, panels, sheets               | Larger shapes need a larger radius to look the same |
| `radius-dialog`                       | 16     | Dialogs                             | The top layer looks the softest                     |
| `radius-pill`                         | 999    | Pills, toggles, avatars             | Fully round ends at any height                      |
| `elevation-flat` to `elevation-modal` | 0 to 3 | Canvas, raised card, overlay, modal | Depth order MUST match stacking order               |
| `border-default`                      | 1      | Outlines and dividers               | Visible without weight                              |
| `border-focus`                        | 2      | Focus rings                         | WCAG 2.2 focus appearance needs a 2 px ring         |
| `motion-instant`                      | 0 ms   | Reduced-motion mode, toggles        | No delay where motion would only slow the person    |
| `motion-fast`                         | 120 ms | Hover, press, small state changes   | Feels immediate                                     |
| `motion-normal`                       | 200 ms | Panels and sheets opening           | Long enough to follow where it came from            |
| `motion-slow`                         | 320 ms | Large view changes                  | Upper limit; slower feels sluggish                  |

Reduced-motion preference MUST switch every nonessential transition to `motion-instant`.

## When no token fits

An agent MUST NOT invent a value. It MUST first try the next role up or down, then propose a new role in `design/tokens.json` with its reason added to this page, in the same PR. A domain value, such as a game board cell or a chart scale, MAY stay raw and MUST sit outside UI chrome.
