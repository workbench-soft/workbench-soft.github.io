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
