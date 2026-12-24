# Design system on the studio site

The studio pages load the shared tokens and `web-button.css` from the pinned
snapshot in `design/vendor/wbs/`. `src/styles/shared-button.css` gives the
shared button the studio colors and the 12 px panel corner.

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

Kinetic, the party games and Paint have their own surfaces and are not part of
this list.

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
