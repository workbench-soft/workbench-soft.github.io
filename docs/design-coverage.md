# Design coverage of the site and games

Each page and game, what it takes from the shared design system, and why the
rest stays local. [design-system.md](design-system.md) lists the controls that
the studio pages and Paint already share.

The pages use design revision `e984ef92`. A replay of the batch codemod on it
changes no file. `design/rollout.json` holds each value that stays, with its
reason.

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
