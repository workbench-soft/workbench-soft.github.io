# Design system on the studio site

The studio pages load the shared tokens and `web-button.css` from the pinned
snapshot in `design/vendor/wbs/`. `src/styles/shared-button.css` gives the
shared button the studio colors and the 12 px panel corner.

## DF06.4-STUDIO-01 Keyboard shortcut to projects

- [x] Keep the first Tab stop fully visible and at least 44 px tall in all nine languages.
- [x] Verify Enter reaches Projects at 320 px and check the link with doubled text.

At `fd712a0c` the focused link measures 40.8 px. Keep the native anchor
and use the control minimum and spacing from snapshot `9b057cca`. Wrap
long labels inside the viewport. Chromium replayed the published HTML,
styles and fonts with the candidate rule. The first Tab showed the link
in 108 cases across nine languages, two themes, three widths (320, 390 and
1280 px) and two text sizes. It stayed hidden before focus. At 320 px Enter
landed on Projects with 84 px of header clearance in all nine languages.

- [x] DF06.4-STUDIO-01a. Split the global stylesheet by responsibility.
      Pages build 52703029278 rejected its growth from 346 to 351 lines.
      Six modules now hold 32 to 72 lines each. Expanding the imports in
      order preserved every nonblank line and all 37 color literals.
      Next, verify Pages and the deployed link.

## Shared controls

| Control                                  | Variant     |
| ---------------------------------------- | ----------- |
| Send the order, in the order form        | `primary`   |
| Copy, beside the studio address          | `secondary` |
| Show all and Show fewer, in each project | `secondary` |

## Controls that stay local

| Control                                   | Reason                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| `.btn` links, such as Order and Our work  | They are links with the studio's glow. The shared button is for commands               |
| Order form fields                         | Native fields with a visible label. The shared field needs React, which the page lacks |
| Project filter chips                      | The shared chips need React                                                            |
| Header menus and language menus           | Lists of links in native `details`, not a command menu                                 |
| Search button and its dialog              | A native `dialog` with its own result list. The shared dialog needs React              |
| Corner button to the order form           | A floating link. The catalog has no floating action                                    |
| Project groups, features and architecture | Native `details`, where several can stay open. The shared accordion opens one          |

The party games have their own surfaces and are not part of this list.

## Paint

Paint is React and uses the released package `@workbench-soft/web-ui` with the `paint-dark` theme of the snapshot. `src/paint/styles/21-web-ui.css` holds the few rules that keep older dialog styles off the shared controls.

| Shared control | Where                                  |
| -------------- | -------------------------------------- |
| `Button`       | The commands of the dialogs            |
| `Select`       | The export format and the Liquify mode |
| `Checkbox`     | The export options                     |

| Control that stays local                 | Reason                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tool palette, layers and command bar     | Dense editor buttons with a shortcut mark or a pressed state. Shared text buttons have no such state |
| Sliders with a number beside them        | The catalog has no slider                                                                            |
| Dialog frames                            | They already use Radix, block editor shortcuts and return focus to the canvas                        |
| Labelled fields in the shared room forms | They keep their own label, limits and order of notes. A later slice can move them                    |

## Kinetic

Kinetic is Preact, and its build fails when the first screen downloads more script than its limit. The shared package needs React and Radix, so Kinetic takes only the shared tokens. Its buttons, dialogs and menus stay local until the system has controls without React.

## Public design catalog

The pages under `/docs/design-system/catalog/` show the public snapshot in
`src/data/design-system/vendor/`. The private design source writes it. Don't edit
it by hand, since the source refuses to replace an edited copy.

- **Package** the previews run `@workbench-soft/catalog-web-ui`, the release the
  snapshot names. Paint uses `@workbench-soft/web-ui`, a separate alias.
- **Preview** each component with a React export needs an entry in
  `src/components/design-system/preview/Preview.tsx` and in `previewIds` of
  `src/data/design-system/preview/discovery.ts`. A test fails without it.
- **Labels** the examples take their text from
  `src/data/design-system/preview/<language>.ts`, in all 9 languages.
- **Live check** the job `design-catalog-smoke` in `pages.yml` reads the live
  catalog after each deployment and compares its source revision and package.
