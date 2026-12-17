# Kinetic localization

## One-pager

Kinetic Studio shows every string a person reads in the 9 Games languages:
en, ru, de, fr, es, zh, ja, ko and nb. Each screen module keeps a typed
catalogue built with `defineCopy`, so a missing key fails `tsc`. A sync test
compares every catalogue with English, and a ratchet test stops new
hard-coded English text from landing outside a catalogue. Server and native
errors reach the person through stable codes mapped to catalogue keys.

## What it does for the person

- **Own language** Kinetic follows `?lang=`, then the language picked on the
  Games site, then the browser language, and falls back to English.
- **Picker** the Inspector shows a Language select above the shortcut setting.
  A change saves `wg-lang` and reloads with `?lang=`, so it still works when
  storage is blocked.
- **No mixed screens** a Russian or Japanese screen shows no English control
  name, error or hint, apart from brand names such as Kinetic Studio.
- **Page language** the document `lang` matches the shown language, so screen
  readers pick the right voice.

## User flows

1. A person with a German browser opens Kinetic and sees German controls.
2. A person who picked Русский on the Games home opens Kinetic in Russian,
   whatever the browser language.
3. A room rejects an edit; the server sends a code and the editor shows the
   reason in the person's language.

## How it works: modules, files, data

- `apps/games/src/kinetic/i18n/lang.ts` resolves the language: the saved
  `wg-lang` choice, then `navigator.language`, `no` and `nn` map to `nb`.
- `apps/games/src/kinetic/language-control.ts` mounts `LanguageSettings.tsx`
  beside `#shortcut-settings` after the panels render, and sets the page `lang`.
- `apps/games/src/kinetic/i18n/define.ts` holds `defineCopy(name, catalog)`.
  The catalogue type requires all 9 languages with English's shape. Each call
  registers the catalogue for the sync test and returns a resolver.
- `apps/games/scripts/kinetic-language-packs.ts` is a Vite plugin for the browser
  build. It writes one file per language and cuts the translations out of the
  code, so a page downloads one language. `src/kinetic/i18n/packs.ts` loads that
  file before the menu or the workshop. If it fails, the page shows English and
  keeps the person's choice. The dev server, the tests and the Worker read the
  full catalogues. See [Kinetic first load](kinetic-first-load.md).
- `apps/games/src/kinetic/i18n/search-names.ts` holds part names in all 9
  languages. The library loads it on the first search.
- `apps/games/src/kinetic/i18n/catalog-sync.test.ts` loads every `*-copy*.ts`
  module under `src/kinetic` and `src/components/kinetic`, then checks that each
  registered catalogue has the same keys, array lengths, value kinds and
  `{name}` placeholders as English, with no empty or untranslated English text.
- `apps/games/src/kinetic/i18n/literal-ratchet.test.ts` counts English UI
  literals per Kinetic source file and fails when a file holds more than
  `literal-baseline.json` allows. `node scripts/kinetic-i18n-baseline.ts
  --write` lowers the baseline once strings move to catalogues.
- `apps/games/scripts/kinetic-mission-text.ts --write` extracts every
  mission string a person reads into `src/kinetic/i18n/missions/en.json`, keyed
  by mission id and field, and drops translations whose English changed.
  Construction hints go to `missions/final/` for the Worker only;
  `worker/machine-campaign-hint-text.ts` reads them by `lang`.
  `src/kinetic/mission-text.ts` lazy-loads one `missions/<lang>.json`, and
  `mission-level-text.ts` rebuilds generated titles and briefs from templates.
  `mission-text.test.ts` fails on stale English or a gap in a finished language.

## Limits

- **Heuristic** the ratchet counts capitalised multi-word literals. It can
  miss a one-word label and count a developer-only message; the baseline
  absorbs those.
- **Brand names** Kinetic Studio, Workbench Games and part brand words MAY stay
  in Latin script.
- **Human review** machine-checked catalogues don't prove natural phrasing;
  native-speaker review of each language remains open.

## Changes

### 2026-12-16 Localize the three exact-route mission revisions (W02/C04, W13)

The ramp handoff and two chain workshops have titles in all 9 languages.
Their descriptions and hints reuse the translations for the same source text
in the original missions. The chain recipe invariant uses a diagnostic code.

### Release checks for guest recovery and edit history

- Personal progress sync, owner recovery and invitation management use the
  shared catalogue resolver and follow the selected Kinetic language.
- Undo and Redo use their visible labels as their accessible names. The
  action details and unavailable reasons remain accessible descriptions.
- Competition evaluation timing uses the `KINETIC_COMPETITION_EVALUATION`
  log event.

### 2026-12-10 Use stable multiplayer diagnostics

- Invalid turn order, unknown round level, active-round conflicts and invalid
  round settings use stable error codes (`turn-order-empty`,
  `round-level-unknown`, `round-already-active`, `round-settings-invalid`).
  Do not render these codes as UI text; map them through a catalogue when
  exposing an error to a player.
- WebSocket policy close 1008 uses `invalid-message-budget-exhausted`; the
  existing client disconnect/reconnect behavior is unchanged. Round storage
  and transition logs use stable event identifiers. The literal baseline and
  ratchet remain unchanged.

### 2026-12-10 Bring every Kinetic string to 9 languages (W13, #391)

- **Why** A01 asks for EN/RU at least, then the Games languages; the org rule
  requires all 9 in the same change. Most Kinetic text was English-only.
- **Changes** add the language resolver, `defineCopy`, the catalogue sync test
  and the literal ratchet; move the EN/RU-only copy modules, the editor chrome,
  panels, mission text and server error codes into 9-language catalogues.
- **Picker** add the Language select (translations rule: Settings lets the
  person pick another language).
- **Steps** infrastructure and tests first, then one PR per area, lowering the
  baseline in each.
- **Docs** `specs/kinetic-studio/08-status.md`, `11-task-register.md` and
  `apps/games/docs/kinetic-editor-accessibility.md`.

### 2026-12-11 Translate the custom-mission and community UI (W12, #390)

- **Why** the custom-mission and community screens predate the W13
  catalogues and still show English in every language.
- **Errors** shared rules and the custom and community clients throw
  `custom-error:<code>`. `customErrorText` in
  `src/kinetic/custom-error-copy.ts` maps those codes, the existing
  `custom-objective:` codes and terrain run codes to the person's language.
  Text from other validators passes through unchanged, as
  `objectiveErrorText` and `localRunIssue` already do.
- **Screens** each `Custom*`, `Community*`, `use-custom-*` and
  `use-community-*` module reads its text from a `defineCopy` catalogue.
  Language data sits in `src/kinetic/i18n/text/<catalogue>/` once a module
  would pass 100 lines.
- **Steps** this entry first, then the error codes and one PR per screen
  group (authoring, player, sharing and publication, community), each
  lowering `literal-baseline.json`.
- **Docs** `specs/kinetic-studio/08-status.md` and the W12 line of
  `11-task-register.md`.

### 2026-12-11 Worker text in the person's language (W13 g7, #391)

- **Why** the Worker sends English notices, recovery text and limit replies.
  The translations rule asks for a stable code and a client mapper.
- **Changes** `src/kinetic/i18n/text/server/<lang>.ts` holds the text by code;
  the Worker imports the English file, so both sides share one source.
  Notices carry `code` beside the English `message` for older clients.
  `src/kinetic/server-text-copy.ts` maps a code, then a known English text,
  to the person's language, and shows a translated "Something went wrong. Try
  again." for unknown text.
- **Replay and history** replay and inspection errors carry a code; an
  internal replay failure answers `replayFailed`. History labels come from the
  same English file and show in the person's language in Undo and Redo.
- **Run issues** the shared validators return English from
  `src/kinetic/i18n/text/run-issue/en.ts`; `localRunIssue` maps it through
  `src/kinetic/run-issue-copy.ts`, so the Run warning, the run notice and
  custom errors show the person's language.
- **Left** HTTP error bodies the client only reads by status, close reasons and
  storage invariant errors stay English: no client shows them.

### 2026-12-11 Mission text in 9 languages (W13 g8b, #391)

- **Why** mission titles, briefs, hints and twists come from data the Worker
  also verifies and fingerprints, so the English source stays as it is.
- **Changes** an extraction script writes `missions/en.json`; display sites
  read titles, briefs, hints and campaign cards through `mission-text.ts`.
  Each language lands in its own PR and then joins `COMPLETE_LANGS`.
- **Done** all 9 languages ship; `COMPLETE_LANGS` lists them all. The Worker
  serves the curated construction hint from `missions/final/<lang>.json` when
  the client sends `lang`.
- **Left** part names inside generated V2 placement hints follow the part
  catalogue; native-speaker review of the machine translations stays open.

### 2026-12-12 Close the W13 string sweep (#391)

- **Why** the last sweep of main found four replay capture errors with no
  catalogue key, and generated V2 hints still named parts in English.
- **Changes** `replay-studio-copy.ts` maps the four `replay-capture.ts` errors
  in 9 languages, with `replay-capture-text.test.ts`. `mission-v2-text.ts`
  turns each English part name in a V2 placement or wiring hint into the
  catalogue name through `partName()`.
- **Counted literals left (1,421)** English source data that the catalogues
  and the Worker read (`src/shared`, 1,008), Worker text no client shows (310:
  HTTP bodies the client replaces, invariant errors, close reasons, logs),
  internal errors that callers catch and replace (94 in `src/kinetic`), the
  page `<title>` and meta text, and the party room page. The ratchet keeps the
  count from growing.
