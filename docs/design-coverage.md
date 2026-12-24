# Design coverage of the site and games

Each page and game, what it takes from the shared design system, and why the
rest stays local. [design-system.md](design-system.md) lists the controls that
the studio pages and Paint already share.

The pages use design revision `9b057cca`. Its tokens equal those of `e984ef92`,
where a replay of the batch codemod changed no file. `design/rollout.json` holds each value that stays, with its
reason.

`design/raw-values.json` gives each file its count of raw colors, and a count can
only fall. The check covers the Kinetic styles and the folders that hold Astro
pages: a new raw color in a page fails lint.

## Studio pages

| Page                                   | Tokens | Shared button             | What stays local, and why                                                                      |
| -------------------------------------- | ------ | ------------------------- | ---------------------------------------------------------------------------------------------- |
| Home                                   | Yes    | Order, copy and show more | Header, search, filters and groups, for the reasons in `design-system.md`                      |
| Runners                                | Yes    | Copy and check again      | Questions are native `details`, where several can stay open                                    |
| Apps, one app and tools                | Yes    | No buttons                | The language list is links in native `details`                                                 |
| About, privacy policy, testers and 404 | Yes    | No buttons                | Text and links only                                                                            |
| Guides                                 | Yes    | No buttons                | The language list is links in native `details`                                                 |
| Sky Altar astrology                    | Yes    | No buttons                | The sign list is a native `select`, since the shared one needs React. The app links use `.btn` |

At 320 px and 200% text the studio pages in the table keep their words on the
screen. `src/styles/site.css` breaks a word that is wider than the phone.

`scripts/apps-browser-reflow.mjs` checks 16 pages for this on each change to
`src/`, and `scripts/paint-browser-a11y-reflow.mjs` checks Paint.

## Static pages

| Page                                                                               | What stays local, and why                                                                 |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `public/privacy.html`                                                              | One plain text page with its own few styles and no control                                |
| `langflip/`                                                                        | One file with its own brand look, copied to the site as it is. It has no form control     |
| Lumiere, Memoire, Memories, Shuttrix, Sky Altar, SongCatcher and TripForge folders | Jekyll builds them apart from Astro, with the GitHub theme. They hold text and links only |

## Games

The games are Preact, so they can't load the React package. They take the
tokens and the shared sizes.

| Page                                        | Tokens | What stays local, and why                                                                       |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| Games home, about, privacy and 404          | Yes    | Game cards are links with the art of each game                                                  |
| Guess the Drawing, Drawing Telephone, rooms | Yes    | Buttons have a colored pressed edge, part of the party look. Each one is at least 44 px high    |
| Clue Duel                                   | Yes    | The word cards are the board of the game                                                        |
| Drawing tools in a room                     | Yes    | Color dots are a paint palette, and they stay smaller than a button so the board keeps its room |
| Kinetic, its menu and its profile           | Yes    | Buttons, dialogs and menus. The first screen has a script limit of 300 KB and uses 297.3 KB     |

## Paint

| Part                                      | State                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Dialog commands, selects and checkboxes   | Shared, from `@workbench-soft/web-ui`                                                              |
| Tool palette, layers and command bar      | Local. They are compact editor buttons with a pressed state, and a 44 px row would cover the photo |
| Correction panels and Liquify             | Local. The catalog has no slider, and the panel rows are compact                                   |
| Generated `public/paint/styles/paint.css` | Written by `scripts/sync-paint-css.mjs` from `src/paint/styles/`. Change the source, not this file |

## Text on gradients

Each text on a gradient of the party look has a contrast of 4.5 or more along the
whole gradient, in both themes and under the pointer. Large gradient headings have
3 or more. `apps/games/src/styles/gradient-contrast.test.ts` checks this, and a new
gradient fails the test until it is on one of its lists.

## Evidence

At revision `e984ef92`, against the pin before it, in Chromium 134.0.6998.35:
320, 390, 768 and 1280 px, 100% and 200%, light and dark. For the games, 200%
is browser zoom, since their text is in px.

| Surface                                                      | Cases | Result                                                |
| ------------------------------------------------------------ | ----- | ----------------------------------------------------- |
| Nine game pages, Kinetic workshop and its goals              | 176   | No difference                                         |
| Paint, its main screen and eight panels, text and zoom       | 288   | No difference. The narrow window fix came after       |
| Every room screen: join, lobby, teams, draw, telephone, duel | 304   | The 44 px controls, and the fixes for a 320 px screen |

A 200% zoom of a 320 or 390 px window leaves 160 or 195 px, under the 320 px
that WCAG 1.4.10 asks for. Some room and game pages scroll sideways there.
