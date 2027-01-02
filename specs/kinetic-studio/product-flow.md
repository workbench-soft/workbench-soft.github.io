# Kinetic product flow: landing, campaign map, results and platforms

## One-pager

- **Landing** the start screen shows a mechanism preview the player can run, then Continue, Campaign, Sandbox and Play together. Help reopens it at any time.
- **Campaign map** each chapter shows a picture, its difficulty range, a status, solved missions and stars. Continue opens the last mission played.
- **Progression** every mission stays playable. The map recommends a path, and Skip for now moves past a hard mission without blocking the campaign.
- **Results** a win shows the mission's stars, parts and run time, a new best, Replay, Next, Campaign map and Invite a friend. A status strip identifies each completed attempt. Wins add a brief sparkle, and a timed-out attempt names the reason.
- **Platforms** the Android and iOS apps handle the Back button and app resume. Local workshops work there. Games on Android handles Kinetic room links. The standalone Kinetic package omits the Games link filter.

## What it does for the person

A new player sees what Kinetic does before building, and a returning player
continues in one tap. The campaign reads as a path of chapters. A hard mission
does not stop progress. A finished run says what went right or wrong and what
to do next.

## User flows

1. A first visit opens the landing. The player presses Run preview and watches a ball roll down a ramp into dominoes.
2. Continue opens the last room or local project. It shows only when one exists.
3. Campaign opens the map. Main menu offers separate blank 2D and 3D workshops, and badges identify mission and campaign physics modes. Into the Depth is an independent all-3D campaign. Play together opens a private workshop and its invitation controls.
4. On the map the player picks a chapter, or presses Continue for the last mission played.
5. Skip for now marks the mission as skipped and opens the next one. The map keeps it playable with a Skipped status.
6. A win shows stars and run metrics. Next, Replay, Campaign map and Invite a friend follow.
   Next saves the following mission directly in a local project. Revision history retains the completed design.
7. A run that times out lists the objectives still pending.
8. In the Android app, Back closes the open dialog first, then goes back a page.

## How it works: modules, files, data

- **Copy** `flow-locale.ts` picks one of the 9 language tables (en, ru, de, fr, es, zh, ja, ko, nb). Each table is typed, so a missing key fails `tsc`.
- **Landing** `KineticLanding.tsx` and `LandingPreview.tsx` sit at the top of the existing start dialog (`TutorialWelcome.tsx`). `landing-continue.ts` reads the last room and local draft.
- **Stars** `campaign-stars.ts` scores a mission from its device record:
  - 1 star for a solved mission.
  - 1 star when the step by step hint stayed hidden (at most 2 hints used).
  - 1 star when the best successful design used no more player parts than the reference solution (`par`).
- **Par** the public campaign data gains `par`, the count of player parts in the reference solution. The recipe itself stays private.
- **Map model** `campaign-map-model.ts` gives each chapter its counts, stars, difficulty range, status and the last mission played, taken from recent projects.
- **Skip** `campaign-skips.ts` keeps skipped mission ids on the device, capped at 200. A later win clears the skip.
- **Status** a chapter is Complete, In progress, Recommended (the first chapter with unsolved missions) or Open. Every chapter stays playable.
- **Results** `run-outcome-model.ts` turns the phase and objectives into a reason. `MissionVictory.tsx` shows stars and metrics from the notebook record.
- **Native** `native-shell.ts` adds the Capacitor Back button and resume refresh. Games on Android uses native membership and a WebSocket to Games. A fresh invite for the open room must restart membership even after access was denied. Keep the invite in the fragment and replace the current history entry. An identical pending invite does nothing. Signed phone verification remains open (P07, WBS-55).

## Limits

- **Device only** stars, skips and Continue use device progress. They do not grant server credit.
- **Mission text** mission titles and twists stay English until W13 localizes the mission data.
- **Native rooms** the room API uses same-origin cookies. Native apps need a secure native identity from W14 before rooms work there.
- **Human study** the P01 novice study (8 of 10 unaided) needs real participants. Software checks do not replace it.

## Changes

### WBS-120 First mission and progression

- KPF01. After a local win, Next saves the prescribed successor in one tap. The completed design stays in revision history. Show the existing saving status and reject repeated or stale requests. A direct mission replacement keeps its confirmation. Prove the offline flow with a win and a saved next mission.
- KPF02. Open the existing Parts panel when a workshop starts on a compact screen. Keep the board usable and let the player dismiss the panel. The mission rail tells the player to choose a part and tap the board. Check portrait, landscape, and a second language.
- KPF03. On a fresh install, start with sound on and respect a saved mute setting. Exercise the first usable playback gesture in the Android shell or its browser equivalent.

KPF01 passed the local Chromium phone test. One tap saved the next mission and it reopened offline. KPF02 and KPF03 remain open. Baseline: bbbcdbcbd4fd2e3f95f51e8711c4d38bad5c28ab.

### 2026-12-10 Landing, campaign map, progression, results and platform parity (W11 / #389)

- **Why** W11 shipped guided practice only. The spec still needs a landing, a chapter map, progression, results and platform parity (P01, P02, C05, P07).
- **Changes**
  - Landing in the start dialog with a preview and four primary actions.
  - Chapter map with pictures, stars, status and Continue.
  - Skip policy and recommended path.
  - Results with stars, metrics and failure reasons.
  - Native Back, resume and link handling.
- **Steps** spec first, then copy and models with tests, then components, then the native shell, then status docs.
- **Docs** `apps/games/docs/kinetic-campaign.md`, `apps/games/docs/features.md`, `08-status.md`, `11-task-register.md`.

### 2026-12-10 One chooser in the start dialog, Continue picks the newer draft (#389)

- **Why** the start dialog showed the landing and the older mode chooser together, so Campaign and an empty workshop each appeared twice. The dialog took its name from the older heading. Continue sent players to an older online workshop even when their local draft was newer.
- **Changes**
  - The older chooser keeps only Show me how and the three examples. Campaign and Build freely now live on the landing alone.
  - The dialog takes its name from the landing title.
  - Continue offers the saved local draft before other online workshops. Connecting to an online workshop already clears the saved draft, so a saved draft is always the newest work.
- **Docs** `apps/games/docs/features.md`.

### 2026-12-14 Top-left parts and clear attempt results

- Move the existing Parts control to the upper left of the workbench toolbar. Keep the open library on the left in wide and side-dock layouts, with a bounded sheet on narrow screens.
- Show a labelled result strip for a mission win or timeout. Celebrate a win with a short, decorative sparkle that respects reduced motion. Keep the failure reason, goal count and retry controls available.
- Verify both results and the Parts control at desktop and phone widths. Update the campaign and feature guides.
