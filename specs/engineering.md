# Engineering section and code metrics

## One-pager

- **For the visitor** the home page shows how Workbench Soft builds software:
  the code rules, the tests, the specs, the docs, the agent setup and the
  stack, with live numbers about the code.
- **Numbers** lines of code, source files, functions, types, tests, modules,
  the share of files under 100 lines, specs, doc pages, commits and merged
  PRs in the last 30 days, and lines per language.
- **Source** `pages.yml` counts them from the org repos on GitHub before each
  build and each night. No count sits in git.
- **Access** the count reads private repos with the repo secret
  `CODE_STATS_TOKEN`. Without it, the build skips the count and the site
  hides the numbers, since the public repos alone undercount.
- **Technology catalog** visitors can see what each technology does in a
  product or studio workflow, why it fits and what else could do the job.

## What it does for the person

A client or a developer who opens the site sees section 04, "Engineering".
It shows the numbers first, then a card per topic, then the stack table. The
hero's "Lines of code" takes its number from the same count.

## How it works: modules, files, data

- **`scripts/code-stats/`** the count. `main.ts` lists the org repos through
  the GraphQL API, clones each one shallow and sparse into a temp folder, and
  writes `src/data/code-stats.json`.
- **Clone** `git clone --depth 1 --filter=blob:none --sparse`, with sparse
  patterns for the source files, the manifests, `specs/`, `docs/` and
  `README.md`. Git fetches only those blobs.
- **Lines and files** the non-blank lines of each source file, grouped by
  language from the extension.
- **Functions, types, tests** ast-grep parses TypeScript, TSX, Rust, Kotlin,
  Swift and Python with one rule file built in `rules.ts`.
- **Modules** each `package.json`, each `Cargo.toml` with `[package]`, and
  each `build.gradle` or `build.gradle.kts`.
- **Activity** commits on the default branch and merged PRs since 30 days
  ago, from the GraphQL API.
- **Page** `src/components/Engineering.astro` and `EngineeringStats.astro`
  read the JSON at build time. The text sits in `src/data/engineering/`, a
  file per language.

### Why ast-grep

The `stack` skill has no tool that parses code in several languages.
ast-grep reads TypeScript, Rust, Kotlin, Swift and Python with tree-sitter,
ships as one binary through mise and is free. A regex count would mistake
comments and strings for code.

## Limits

- **Repos left out** forks, and the built copies and moved code the old count
  skipped: `aspirationstyle-site`, `farnear-site`, `media-organizer`,
  `shuttrix`, `workbench-soft`.
- **Code left out** `vendor/`, `dist/`, `generated/`, `binaries/`, `*.min.*`
  and `worker-configuration.d.ts`.
- **Functions** named ones: declarations, methods and arrow functions bound
  to a name. A callback passed inline doesn't count.
- **Local build** with no `src/data/code-stats.json`, the section hides its
  numbers. `mise run code-stats` writes the file with the `gh` login.

## Changes

### 2026-12-22 Technology choices

The existing stack table names default tools by job. Visitors need product
examples and the trade-offs behind those defaults. They also need to see
specialist libraries and services that sit outside the default stack.

Add a grouped catalog immediately after the stack table in `#engineering`.
Each entry names a tool or a set of tools that work together. Give a concrete
use, a reason tied to that use and plausible alternatives. Alternatives describe
options for the same job. Treat a past evaluation as fact only when documented.
Use project architecture pages, tracked manifests and official product docs as
evidence. Cover internal tooling through public use cases, such as Archon on a
phone and Bitwarden for release automation.

Render the content at build time in the existing Engineering section. Keep
localized use and reasoning in 9 catalogs keyed by technology. Share product
names and alternatives across locales. Use semantic headings and a stacked
layout that wraps at narrow widths. Keep project architecture links available
so visitors can find details and dependencies for each product.

- [x] ENG-01: Publish the Engineering technology catalog in all 9 languages.
      Check locale parity, verify public product examples and compare the rendered
      English and Russian pages on desktop and mobile.
- [x] ENG-02: Reconcile the catalog with direct dependencies and tools across
      the public portfolio. Record any entries that still need a documented use,
      reason or alternative. Check the live Engineering section after publication.
- [x] ENG-03: Add a project library index. List names found in the tracked
      manifests and catalog files for each sampled project. Show the source date
      and scope in all 9 languages. Keep the list readable and keyboard accessible
      at narrow widths. Validate project anchors and show where visitors can read
      documented examples in the catalog.

Baseline: `9b66f6cf`. Plan: `d786ff1`. The catalog and nine translation
files are implemented in the [catalog PR](https://github.com/workbench-soft/workbench-soft.github.io/pull/2627).
The local build passed. Chrome verified the English page at 1365 px and the
Russian page at 360 px. Each had 41 entries, four keyboard-operated groups,
working project links, and no overflow or catalog axe-core violations.
[Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50917902950)
and the [browser checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50917902861)
passed for `07b3b465`.
The second catalog slice adds native Android components, desktop frameworks,
browser tools, specialist APIs and delivery utilities audited against public
architecture records. ENG-02 remains open for the remaining direct dependency
review. Some manifest entries still need a sourced product use or a practical
alternative before they can be described in the catalog.

ENG-03 adds a dated snapshot of 464 declared package and tool names across
35 project lists. The snapshot reads available npm, Cargo, Gradle, Python,
Swift and .NET manifests. The main technology catalog holds the reviewed
use cases, trade-offs and alternatives.

[The additional technology entries](https://github.com/workbench-soft/workbench-soft.github.io/pull/2629)
and [the library index](https://github.com/workbench-soft/workbench-soft.github.io/pull/2631)
were published together by [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50919749001)
from `b922c5b3`. [The browser checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/50919748908)
passed. All 9 public routes returned 62 technology entries and the library
index. Chrome verified keyboard access, the KeepPad dependency list, project
links, no catalog overflow and no axe-core violations in English at 1365 px
and Russian at 360 px.

ENG-02 stayed open at that point. The snapshot establishes that packages were declared.
It does not establish each package's use, the reason for choosing it or an
alternative. The organization register row is pending while its index file
is claimed by the Consdr design progress work.

The package lists link recognized package names to the matching technology
explanations. Tailscale and Bitwarden also explain the trade-offs of hosting
the coordination server or replacing the custom secrets transfer with a
managed GitHub sync.

### 2026-12-26 Explain each declared package (ENG-02)

- **Baseline** `8e8566dc`. The index of 2026-12-22 holds 468 names. 73 link to an
  entry of the catalog and 395 don't.
- **Slice 1** the index of 2026-12-26 holds 486 names in 38 projects. 244 link to
  an entry. The old scan read no Gradle script besides `build.gradle`, so it
  missed the libraries of Lumiere Player for Android.
- **Slice 2** adds 50 entries, 115 in all. 483 of the 486 names link to one.
- **No entry needed** `unexplained.json` lists three names. `@emnapi/runtime`
  only pins a version for the lockfile. Guitar Upscale loads
  `@types/digital-goods-browser` in `tsconfig.json`, and no code calls that API.
  No code imports `react-native-blob-util` in Memoire.
- **Unrecorded reasons** an entry without a decision in its project gives the use
  and the trade-off. Its other options are known alternatives, with no claim
  that the studio tried them.
- **Delivery** [#2950](https://github.com/workbench-soft/workbench-soft.github.io/pull/2950)
  merged as `cf9ee588` and [#2951](https://github.com/workbench-soft/workbench-soft.github.io/pull/2951)
  as `e9d6716e`. [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51870456210)
  passed.
- **Live check** on 26 December each of the 9 pages holds 115 entries. In Chromium
  at 1365 px and 360 px, in English and Russian, each of the 92 link targets
  opened its entry with no overflow. Axe ran on the built page and found no
  violation in the catalog.
- **Outside the index** Archon, git-aliases and gh-review-notify declare no
  package. The repo of Memories for Windows is gone, so its manifest can't be read.
- **Index** read each manifest on `origin/main` again. Shuttrix and Media
  Organizer sit in the Memories repo, so each gets its own list and Memories
  keeps the rest. Projects without a package manifest stay out of the index.
- **Links** move from code to `technology-links.json`, one list of packages per
  entry. A package links to an entry only when the text covers its job.
- **Entries** a package that was a choice of its own gets an entry in all 9
  languages. The reason comes from the Decisions of that project or from its
  code. Without a recorded reason, the text gives the use and the trade-off.
- **Unexplained names** a test fails on a name with no link. A name may stay
  out only through a list in `unexplained.json`, with its reason here.
- **Slices** the first PR updates the index, moves the links and adds the
  companion packages. The second adds the new entries and turns the test on.
  A docs PR ticks ENG-02 after the live check.
- **Acceptance** Vitest under `src/data/engineering`, a full build, and the built
  page at 1365 px and 360 px in English and Russian: no overflow, working links
  and no axe violations in the catalog.

### 2026-11-15 First version

- **Why** the owner wants the site to present the studio as a strong
  engineering team: the code rules, testing, specs, docs and the agent setup.
  The lines of code count sat in a committed JSON, and the owner wants it
  live from GitHub, with numbers that describe the code and its quality.
- **Changes**
  - **`scripts/code-stats/`** replaces `scripts/code-lines.ts`, and
    `src/data/code-stats.json` replaces the committed `code-lines.json`.
  - **`mise.toml`** pins `ast-grep`, and `code-stats` replaces `code-lines`.
  - **`pages.yml`** runs `mise run code-stats` before the build, with a
    nightly schedule.
  - **`src/components/`** the new section, a nav link, the hero number.
  - **`src/data/engineering/`** the text in 9 languages, with a test that
    each language holds the same topics and points.
- **Steps** the spec, the count, the section in English, the translations,
  the docs.
- **No token yet** the first deploy counted only the 7 public repos, so the
  build now skips the count until the secret exists.
- **Docs** `README.md`, `docs/features.md`, `docs/architecture.md`,
  `CHANGELOG.md`, and the workspace `docs/accounts.md` for the token.

### 2026-12-06 CI runner setup link in Engineering

- **Why** visitors could not find the existing new-computer runner setup guide from the home page.
- **Changes** Engineering shows a localized callout that links to `/runners/`, where Windows and macOS setup commands and enrollment status live.
- **Access** the callout says registration is only for active Workbench Soft organization members. The organization owner must enable enrollment first.
- **Docs** `docs/features.md` describes the link and access restriction.

### 2026-12-06 Localized runner onboarding guide

- **Why** the Engineering callout is translated but its destination has English-only setup instructions.
- **Flow** each home-page locale opens the same language at `/LOCALE/runners/`, with Windows/macOS commands, accessible copy and health feedback, an organization-member warning and the owner setup instructions.
- **Design** the guide reuses one page component, one translation type, and a shared command list. It keeps a visible language switcher and an English canonical route.
- **Checks** unit tests verify all 9 language keys, runner command parity and copy/health status labels. CI checks build and browser interactions before merge.
- **Docs** update `docs/features.md` and the runner docs.
