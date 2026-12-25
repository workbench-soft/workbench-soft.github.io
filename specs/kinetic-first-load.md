# Kinetic first load

## One-pager

- **Problem** a first visit to the Kinetic menu downloads 495 KB of compressed
  scripts, and opening the workshop takes 991 KB. The budget is 300 KB.
  About half is text in the 8 languages the person doesn't read.
- **Fix** the page loads one language. Code that a screen doesn't need yet
  loads when the person asks for it.
- **How** the build moves each language into its own file and loads it before
  the menu or the workshop starts. The source catalogues stay as they are.
- **Risks** a language file that fails to load leaves English on screen. Search
  by a part's name in another language needs its own small file.
- **Now** the menu takes 141.8 KB and the workshop 288.3 KB. Both are inside the 300 KB budget. The menu draws before the 85 KB mission download. LOAD5 is live on `744198fd`. Physical devices and screen readers remain unchecked.
- **Game mode panel** loads after a person joins a room, through
  `LateModePanel.tsx`. Projects on the device never need it.

## Scope and non-goals

In scope: the JavaScript the browser downloads before the menu or the workshop
is usable, on the web, Android and iOS builds.

Out of scope: the Worker bundle, fonts, CSS, audio, the three.js and Rapier
files (they already load on demand), and the wording of any translation.

## Current behavior and baseline

Measured on 2026-12-17 from a production build of `2db37585`. The script walks
the static imports of each page entry and adds up gzip level 9 sizes.

| Screen                         | Files | Gzip     |
| ------------------------------ | ----: | -------- |
| Startup script                 |     6 | 8.8 KB   |
| Menu, `/games/kinetic/`        |    32 | 495.1 KB |
| Workshop, `?new`, `?room=` etc |    45 | 990.9 KB |

What fills the workshop, as gzip per module, so the parts add up to more than
the whole:

- **Text** 147 catalogues in 9 languages each. One language of all of them is
  54 to 73 KB. Part names and descriptions alone are 99 KB.
- **Mission texts** 46 files in 4 folders of `src/shared` keep 9 languages per
  mission, about 90 KB.
- **Physics** planck is 57 KB, and the menu loads it too.
- **Mission data** `machine-authored-public.json` is 50 KB and
  `machine-curated-campaign.json` is 27 KB. The menu loads both.
- **Workshop panels** 137 components are 73 KB.

`kinetic.astro` already picks the menu or the workshop with a dynamic import,
and `mission-text.ts` already loads one language of mission text.

Two other audit findings were rechecked on the same revision and need no work:

- **First visit room** a bare address opens the menu and joins no room
  (`entry-route.ts`, #1873 to #1882).
- **3D projects** `local-run-compatibility.test.ts` covers a spatial backup
  (#2305).

## Target behavior and user flows

1. A person with an English browser opens the menu. No translation downloads.
2. A person with a Russian browser opens the menu. The startup message shows in
   Russian, one Russian file loads, then the menu appears in Russian.
3. The person picks another language in Settings. The page reloads, as today,
   and loads that language.
4. The language file fails to load. The app opens in English and works.
5. A person types a part name in any of the 9 languages into the library
   search. The part is found, as today, once the names file has loaded.

## Design and decisions

- **Language files** a Vite plugin, `scripts/kinetic-language-packs.ts`, runs on the client
  build only. It imports every catalogue module in Node, reads
  `registeredCatalogues()`, and writes one file per language. In each module it
  cuts the third argument of `defineCopy`, so the bundler drops the imports of
  the other languages.
- **Same source** authors keep writing `defineCopy(name, en, rest)`. `tsc`, the
  sync test, the dev server and the Worker still see all 9 languages.
- **Loading** `i18n/packs.ts` loads the page language. The page scripts await
  it before they import the menu or the workshop, since some modules read copy
  while they load.
- **Startup copy** `startup-copy.ts` keeps all 9 languages, because it shows
  before any file loads.
- **Mission texts** the same plugin keeps only `en` in the mission text files
  for the client. The `walled-missions` catalogue carries the rest.
- **Search names** a names file with all 9 languages loads on the first search.
  Until it arrives, search uses English and the shown language.

Turned down:

- **Rewriting 147 catalogues into per-language loaders** about 900 files change,
  each resolver turns async, and other sessions edit these files daily.
- **One file per language and screen** it saves about 40 KB for non-English
  menu visitors. It stays open as a later step if LOAD2 misses the budget.

## LOAD4: mission data on demand

Measured on `a4c7d32e`: the workshop loads 373 KB. The two mission data files
take 78 KB of it (`machine-authored-public.json` 50 KB,
`machine-curated-campaign.json` 28 KB); with the V2 generator that hangs off
them, 93 KB. The free workshop reads none of it before a person opens a mission.

- **Client build only** a Vite plugin, `scripts/kinetic-mission-data.ts`,
  replaces the two JSON imports with lists of the same length and no entries.
  The Worker, the tests and the scripts keep the full files.
- **Fill in place** `src/kinetic/mission-data.ts` imports the real files on
  demand and writes each entry into those lists, so the 25 modules that read
  them keep their code. Lookups built from the lists at load time (the mission
  map in `machine-curated-campaign.ts`, titles in `mission-level-text.ts`,
  templates in `machine-generated-public.ts`, counts in the menu) build on
  first use instead.
- **Valid levels** the length is known at once, so `isLevel` and the record
  decoders accept a stored mission before the entries arrive.
- **Gates** the two places that set the room's level wait for the data first:
  a room snapshot (`room-state.ts`, through the message queue in
  `connection-message.ts`, which keeps message order) and a local project
  (`local-editor-state.ts`). The campaign map waits inside its dialog. The
  menu waits before it mounts, as it lists missions.
- **Blueprint import** waits for the catalogue before checking a recorded
  mission revision and solver. If the download fails, the import reports a
  read error and the player can select the file again. Files without a
  recorded mission identity can still open a preview while the data loads.
- **Free workshop** starts without the data and loads it in the background 2 seconds after start, then redraws the side panels.
- **Mission code** the V2 mission generator and the walled mission texts come in the same load, through holder modules (`machine-v2-deferred.ts`, `walled-text-holder.ts`) that the plugin points their importers at.
- **Failure** a failed load shows "Missions could not load. Check your connection; Kinetic tries again." in all 9 languages and tries again every 3 seconds. The free workshop keeps working. In the menu a failure shows the startup screen's error and Reload.

Turned down:

- **A file per mission** remixes and power labs are built from the authored
  list, and the campaign map needs every title, so most pages need the whole
  list anyway.
- **Async lookups** `getLevel` has about 60 callers in the client, the Worker
  and the tests; turning it async is a far larger change for the same bytes.

## LOAD5: make the menu usable before missions download

On main `d437ae05`, LOAD4 still adds about 85 KB of mission files to the
menu's wait before its first render. The menu already knows the campaign count
from build metadata, and reads saved projects independently.

1. Start Kinetic and render the menu once its interface language is ready.
2. Open Workshop, Lessons or Settings without requesting mission files.
   My projects requests them only when a recent room needs a mission title.
3. Open Campaigns or Challenges to load mission data and mission
   translations. An inline status announces the wait. Keep the Back button
   usable throughout.
4. Show the requested section as soon as it is ready. If the download fails,
   show the existing localized load error and Reload action in that section.
   Reload keeps the selected section. A return to the menu keeps other routes
   usable. Saved projects stay accessible while their room titles load.

Reuse the existing mission loader, menu navigation and status styles.
Keep local project lookup independent of the mission request. Direct links to
mission sections use the same gate. Web and native builds share this menu.
The design snapshot is `90568fb263205b8de2da027e09df094c226bd4ab`.

## LOAD6: Project panels and the local editor on demand

On `743010d9` the workshop takes 298.2 KB, so the next feature would break the
limit. Two parts that a room does not use at once leave the first load.

- **Project panels** saved blueprints, local projects, progress files and
  diagnostics sit in the inspector's Project section, which starts closed.
  `project-panels-loader.ts` loads them after the first frame. A failed load
  tries again on a later update. "Open saved blueprints" waits for them, or
  says that they could not load.
- **Local editor** `local-editor-loader.ts` loads it when a local project
  opens. A mission that starts from a local project loads draft storage then.
- **Error reports** still start with the editor, before any panel.
- **Live inspection** joins the panels after the first frame. It is off until a
  person turns it on in its section, which also starts closed.
- **About window** `part-about-lazy.ts` holds the example, the pairs and the
  window. It is fetched together with the panels, so the button opens it at
  once. An earlier press waits for it; a failed load shows a message.
- **Offline** the offline worker caches every built file, these included.

## Acceptance and verification

- **Budget** the menu and the workshop each load at most 300 KB of gzip JavaScript in English, or this spec states the measured gap and its cause. LOAD4 measures the free workshop; a mission adds the mission data file.
- **Language** a production build in Russian and Japanese shows no English
  where the old build showed a translation.
- **Failure** with the language file blocked, the menu opens in English.
- **Accessibility** the document `lang` matches the text on screen. The
  startup message keeps its `status` role. No visual design changes.
- **Security and data** no stored data, room message or Worker route changes.
- **Commands** from `apps/games`: `mise x -- pnpm typecheck`,
  `mise x -- pnpm lint`, `mise x -- pnpm test`, `mise x -- pnpm build`.
- **Release** the Games deploy passes, and the live page loads the new files.

## Implementation checklist

- [x] LOAD1: the client loads one language. Depends on: none. Paths:
      `apps/games/scripts/kinetic-language-*.ts`, `astro.config.mjs`, `src/kinetic/i18n/`,
      `part-text-copy.ts`, `library-metadata.ts`, `src/pages/kinetic*.astro`.
      Acceptance: flows 1 to 5, and no translated table in the English graph.
      Tests: plugin test, search test, build measurement, browser check in `ru`. State: verified. Evidence: #2558, [Games run 49972040313](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49972040313), live on `06ff42f2`.
- [x] LOAD2: the menu and the workshop load only the code they use first.
      Depends on: LOAD1. Paths: the import graph of `mount-main-menu.ts` and
      `mount-workshop.ts`. Acceptance: the budget above. Tests: build measurement,
      browser check of the menu, a mission and a local run. State: verified, live on `91309b67`. Gap: the workshop is 78 KB over, see Changes. Evidence: #2562, #2567, [Games run 49976346341](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49976346341). The collaboration browser shard timed out once on `91309b67` and passed on rerun; #2571 made the progress smoke wait for its text.
- [x] LOAD3: the build fails when a screen passes its size limit. Depends on:
      LOAD2. Paths: `apps/games/scripts/`, `package.json`. Acceptance: a limit set
      below the measured size fails the build with the screen and both numbers.
      Tests: script test. State: verified, [Games run 49986852492](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49986852492) built with the check on `a4c7d32e` (#2568). Evidence: `scripts/kinetic-first-load-budget.ts` runs in `pnpm build`; limits menu 300 KB, workshop 385 KB; build measured 206.7 KB and 378.0 KB.
- [x] LOAD4: the mission data loads when a mission, a room snapshot, a local
      project or the campaign map needs it. Depends on: LOAD3. Paths:
      `scripts/kinetic-mission-data.ts`, `astro.config.mjs`,
      `src/kinetic/mission-data.ts`, `connection-message.ts`,
      `local-editor-state.ts`, the lookups named in LOAD4 above.
      Acceptance: the workshop limit drops to 300 KB and the build passes;
      a mission link, a room on a mission, a local mission project and the
      campaign map open as before; a blocked data file leaves the free workshop
      working and shows the error. Tests: plugin test, gate tests, browser
      check of those four paths and the blocked file. State: verified.
      Evidence: [#2574](https://github.com/workbench-soft/workbench-soft.github.io/pull/2574),
      main `d1e3b41a`: Games, Pages, browser quality, W04 engines, benchmark
      and V2 corpus passed; live `release.json` shows `d1e3b41a`.
      Blueprint import follow-up: reproduced an early version rejection on
      `e7b53275`. Focused tests hold the mission data request, allow unversioned
      imports before it resolves, and cover download failure and retry.
      [#2602](https://github.com/workbench-soft/workbench-soft.github.io/pull/2602)
      added the import gate and [#2603](https://github.com/workbench-soft/workbench-soft.github.io/pull/2603)
      fixed the test callback type. On deployed `57da426b`, Chromium held
      the download, then verified preview, import, Step and exact local
      checkpoint reload at 1280 × 800 and 390 × 844 without a room socket.
      See the [release evidence](kinetic-studio/08-status.md#w02-solver-3d--prg-s08--deployed-blueprint-recovery).

- [x] LOAD5: the menu and non-mission sections work before the mission files
      arrive. Depends on: LOAD4. Paths: `mount-main-menu.ts`,
      `KineticMainMenu.tsx`, mission section content and main menu browser smoke.
      Acceptance: hold or fail the mission request and verify the menu, status,
      Back and reload recovery. Verify a localized campaign and the build budget.
      State: verified on the production web build. The local Chromium smoke
      held and failed the data request, then recovered it through Reload with
      the section preserved. Main and deployment evidence appears below.
      [Plan commit](https://github.com/workbench-soft/workbench-soft.github.io/commit/a539b9cb67f409f4fd42f359c7838a59ad8dc7e0)
      · [Implementation](https://github.com/workbench-soft/workbench-soft.github.io/pull/2576).

## Continuation

- Updated: 2026-12-17. Baseline: `workbench-soft/workbench-soft.github.io` at
  `744198fd`.
- Active ownership: none.
- Next: physical Android and iOS checks and screen-reader acceptance.
- Blockers: none.

## Changes

### 2026-12-17 LOAD5, menu startup

- **Size** the production build measured 131.9 KB for the menu and 296.2 KB
  for the free workshop. Both passed the 300 KB budget. Opening Campaigns or
  Challenges now starts the mission download.
- **Local browser** Chromium detected the startup block on `d437ae05` and
  passed the held request, Russian load status, error, Back and Reload on
  LOAD5. The responsive menu passed at 5 sizes. The local Worker smoke
  opened 2D and 3D workshops and the campaign.
- **Production** [Games deploy](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50035608740/job/154244451261)
  and [release.json](https://games.workbench-soft.com/games/kinetic/release.json)
  identify `744198fdd6ec139640c458f55a25ed28d61429b5`. A read-only Chromium
  check confirmed that the Russian menu and Settings requested no mission
  chunks. Campaigns requested both chunks without opening a room socket.
- **Site** [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50035608795)
  checks, build and deploy passed. The live Games page showed the updated
  first-run description in English and Russian. The repository feature check
  reported the same documentation gaps as the baseline.
- **Checks** [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50035608740)
  passed with 6,986 tests and 11 skips. The same revision passed
  [Firefox and WebKit](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50035608780).
  The [Chromium run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50035608736)
  contains the menu regression in the authoring job.
  The [LocalCI workflow filter](https://github.com/workbench-soft/local-ci/blob/main/dashboard/status/workflow-names.ts)
  excludes Games and Pages from AutoHeal Checks. No repair run was recorded.

### 2026-12-17 LOAD4, mission data on demand

| Screen   | Before   | Now      |
| -------- | -------- | -------- |
| Menu     | 206.7 KB | 131.5 KB |
| Workshop | 373.0 KB | 296.1 KB |

- **Data** the browser build ships the authored and curated mission lists
  empty, with their length, and `src/kinetic/mission-data.ts` fills them in
  place. Lookups built from the lists rebuild when the lists grow
  (`machine-deferred-list.ts`).
- **Waits** a room snapshot on a mission, a local mission project, the
  campaign map and the menu wait for the data. Room messages keep their order
  behind a held snapshot.
- **Limit** the workshop limit drops from 385 KB to 300 KB.
- **Live** on `d1e3b41a` the production menu draws with 156 missions and
  loads the mission files apart from its first load.
- **Menu** its first load fell to 132 KB, but it waits for the 85 KB data files
  before it draws, as it lists missions. This is the old wait moved, not a
  saving.
- **New rooms** a new room opens on mission one, so `?new=1` and first
  visits wait for the data before the mission shows. The menu's free workshop
  does not.
- **Checked** on a local Worker: the collaboration and authoring browser
  shards pass. With the data file blocked, the free workshop opens and works,
  a mission shows the notice and then appears 2.7 s after the file loads, and
  the menu shows the startup error with Reload.
- **Design** `DESIGN.md` of `agent-skills-private` at `ea44b9b6`. The
  error reuses the workshop notice panel; no new styles.

### 2026-12-17 LOAD3, size check

- **Check** `pnpm build` runs `scripts/kinetic-first-load-budget.ts` after
  Astro. It sums the gzip size of the page scripts and each screen's chunk with
  its static imports, and fails with the screen and both numbers.
- **Limits** menu 300 KB, the budget. Workshop 385 KB, 7 KB above its measured
  378 KB, until the mission data loads on demand.

### 2026-12-17 LOAD2, dialogs on demand

| Screen   | Before   | Now      |
| -------- | -------- | -------- |
| Menu     | 202.6 KB | 206.7 KB |
| Workshop | 399.4 KB | 378.0 KB |

- **Dialogs** the campaign map and the mission maker load when a person opens
  them. The campaign map also loads 3 seconds after the workshop starts.
- **Failed load** the dialog says so in all 9 languages and offers a retry.
- **Gap** the workshop stays 78 KB over the budget. The cause is the mission
  data: `machine-authored-public.json` takes 50 KB and
  `machine-curated-campaign.json` 27 KB. Mission lookups read both at once,
  without a wait, so a lazy load needs a change in each caller.
- **Design** `DESIGN.md` of `agent-skills-private` at `ea44b9b6`. The wait and
  the error reuse the dialog's existing status, alert and button styles.

### 2026-12-17 LOAD2, physics on demand

| Screen   | After LOAD1 | Now      |
| -------- | ----------- | -------- |
| Menu     | 269.7 KB    | 202.6 KB |
| Workshop | 458.9 KB    | 399.4 KB |

- **Cause** two imports pulled in the whole physics engine: the moving part
  preview, and a helper beside the custom mission checker.
- **Preview** a part preview shows its first picture at once and moves once the
  engine arrives. If the engine fails to load, the picture stays still.
- **Moved code** the pixel scale, shot IDs, door shift, signal power check and
  player design sit in their own modules, with the same code as before.

### 2026-12-17 LOAD1, one language per page

| Screen   | Before   | After    | Language file, other than English |
| -------- | -------- | -------- | --------------------------------- |
| Menu     | 495.1 KB | 269.7 KB | 58 to 73 KB                       |
| Workshop | 990.9 KB | 458.9 KB | the same file                     |

- **Same text** a browser compared the new build with a build without the
  plugin. The menu, the workshop and the notice page showed the same text in
  Russian, Japanese, German and English, 3,526 to 3,528 strings in the workshop.
- **Blocked file** the menu opened in English with `lang="en"`.
- **Search** "Короткая балка" found its part on an English page.
- **Offline** the offline cache lists every language file and the names file.
- **Still in 9 languages** the startup message and two plural forms, about
  1 KB.

### 2026-12-17 five-lens audit follow-up

- The audit in #1854 left first load open. This spec records the new baseline
  and the plan.
