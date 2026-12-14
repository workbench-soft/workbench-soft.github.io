# User flows

## Kinetic local projects

1. Open Kinetic's inspector and expand Local projects.
2. Name a sandbox, copy the current design or open an imported backup locally.
3. Edit the project. Saved appears after the IndexedDB transaction commits.
4. Use Run, Pause and Reset to test with the shared physics engine.
5. Reopen the project to recover its design and compatible paused checkpoint.

The last opened local project resumes from Kinetic's plain address.
An explicit room link or New workshop action opens the requested online workshop.
Prepared local files allow reopening without a network connection.
The offline status identifies pending updates and incomplete caches.

## Kinetic transfer and recovery

1. Export a project or personal progress before clearing browser storage.
2. Choose an import file and review its preview before confirming.
3. Restore a prior project revision when a design needs recovery.
4. Keep or export a rejected edit when another tab changes the project.
5. Confirm deletion to remove a local project or local progress.

Project imports create separate copies. Progress imports merge personal history by mission version.
Imported progress does not grant verified online credit.
See the [local project guide](../apps/games/docs/kinetic-local-projects.md) for quota and damaged-data recovery.

## Paint opens a floating Inpaint fallback

1. Open Paint and request the floating Inpaint dialog.
2. If the native fallback owns the dialog, Paint loads its drag and positioning adapter on demand.
3. If the user closes the dialog before the adapter resolves, the pending callback is invalidated and cannot reopen it.
4. If the optional adapter cannot load, Paint opens the same dialog as a native modal.
5. The normal modal path remains synchronous and does not load the optional drag adapter.

## A visitor reads the page in their language

1. A search result or a link opens the page in one of the 9 languages.
2. The visitor presses the globe button in the header.
3. The menu lists each language in its own name, such as Deutsch or 日本語.
4. A pick opens the same page in that language, at `/` for English or `/<code>/` for the rest.

```mermaid
flowchart LR
  search["Search result or link"] --> page["Page in one language"]
  page --> globe["Globe button"] --> menu["Language menu"]
  menu --> pick["Pick a language"] --> other["Same page at /code/"]
  menu --> away["Click outside or Esc"] --> page
```

## A client looks for a studio

1. The client opens <https://workbench-soft.com> and reads the hero.
2. The client opens Services and picks the kind of work they need.
3. A project chip on the card jumps to a project that shows that work.
4. The client reads the features, then presses Start a project or Order an app in the corner.
5. The page scrolls to the order form at the bottom.

```mermaid
flowchart LR
  hero["Hero"] --> services["Services"]
  services --> chip["Project chip"] --> panel["Project panel"]
  hero --> work["See the work"] --> panel
  panel --> order["Order an app button"] --> form["Order form"]
  hero --> start["Start a project"] --> form
```

## A client sends an order

1. The client presses Order an app in the corner, Start a project, Contact, or opens a `#order` link.
2. The page scrolls to the form at the bottom with the cursor in the message box. The corner button hides.
3. The client says what to build, gives an email for the reply and, if they want, a name.
4. Send the order, or `Ctrl+Enter`, posts it from the site. A line says it reached the studio, or gives the email address on a failure.
5. A client who prefers their own mail app presses the address under the form, or Copy.

```mermaid
flowchart LR
  any["Any point of the page"] --> button["Order an app button"] --> form["Order form"]
  hero["Start a project"] --> form
  link["#order or #feedback link"] --> form
  form --> send["Send the order"]
  send -->|ok| thanks["Thanks line"]
  send -->|failed| mail["Email address to write to"]
  form --> alt["Address under the form"] --> app["Own mail app"]
```

## A visitor finds a feature

1. The visitor presses `Ctrl+K` or `/`.
2. The visitor types a word, such as "voice".
3. The list shows the projects and features that hold the word.
4. Enter or a click closes the search and scrolls to the item, which lights up.

```mermaid
flowchart LR
  key["Ctrl+K or /"] --> type["Type a word"] --> list["Matching projects and features"]
  list --> pick["Enter or click"] --> scroll["Page scrolls to it, the item lights up"]
  list --> none["No match"] --> type
```

## A visitor checks agent guidance

1. Open the projects section and find Agent Skills or Archon.
2. Expand the project features to read Context discovery or Agent context.
3. Open the feature explanation for source scope and setup limits.
4. Use the public source link on Agent Skills to find the installer documentation.

Private rules remain outside the public site. Local installation does not change
ChatGPT or Claude account instructions.

## A visitor opens a game

1. The visitor presses Games in the header.
2. The list shows all games, each game, and About the games.
3. A game opens on games.workbench-soft.com. About the games scrolls to the Workbench Games panel.

```mermaid
flowchart LR
  games["Games in the header"] --> list["Games list"]
  list -->|a game| play["Game page on games.workbench-soft.com"]
  list -->|About the games| panel["Workbench Games panel"]
```

## A visitor reads more features

1. A project shows its first 6 features, one line each.
2. Show all opens the rest. Show fewer folds them again.

```mermaid
flowchart LR
  panel["Project panel"] --> six["First 6 features"] --> more["Show all"] --> all["Every feature"] --> less["Show fewer"] --> six
```

## A client reads how a project is built

1. The client clicks a feature, and its "How it works" line opens under it.
2. The client opens "How it is built" under the features.
3. The block lists the parts and their jobs, the data flow and the projects it talks to.
4. A project link scrolls to that project's panel.

```mermaid
flowchart LR
  feat["Click a feature"] --> how["How it works line"]
  block["How it is built"] --> parts["Parts"] & flow["Data flow"] & links["Connected to"]
  links --> other["Other project's panel"]
```

## A visitor filters the projects

1. The visitor opens Projects.
2. A chip picks Apps, Developer tools or Archive.
3. The index and the panels keep only that kind. All brings the rest back.

```mermaid
flowchart LR
  projects["Projects"] --> chip{"Chip"}
  chip -->|Apps| apps["App panels"]
  chip -->|Developer tools| tools["Tool panels"]
  chip -->|Archive| archive["Archived panels"]
  chip -->|All| all["Every panel"]
```

## A reader looks up their sign

1. A search result or the Sky Altar app opens an article, such as `/skyaltar/astrology/signs/leo/`.
2. The reader reads it and follows a related article or the compatibility page.
3. The Today page shows today's Sun and Moon signs and a tip for the reader's sign.
4. The app card leads to Google Play or the APK.

```mermaid
flowchart LR
  search["Search or the app"] --> article["Article"]
  article --> related["Related article"] --> article
  article --> today["Today page"] --> pick["Pick your sign"] --> tip["Tip for today"]
  article --> app["Google Play or APK"]
```

## A tester joins the closed tests

1. The Google Group welcome or a tester email opens `/testers/`.
2. The tester presses "Join group" on the `workbench-soft-testers` group.
3. For each app the tester opens "Join the test" and presses "Become a tester".
4. "Install" opens the app on Google Play, and the tester keeps it for 14 days.

```mermaid
flowchart LR
  mail["Group welcome or email"] --> page["/testers/"]
  page --> group["Join the Google Group"] --> join["Join the test"] --> install["Install"] --> keep["Keep 14 days"]
  join -->|App not available| later["Try again in a few days"]
```
