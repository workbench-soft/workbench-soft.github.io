# W07 U02 library discovery

This slice makes the existing catalogue discoverable by name, material and purpose. It adds a way to inspect parts that a mission does not supply, without changing inventory or placement authority. It does not add placement rotation, transformed ghosts, alignment or new simulation behavior.

## Defaults and interaction

The initial search is empty, category and collection are **All**, and both availability checkboxes are off. Available kinds come first, followed by exhausted kinds and then mission-unavailable kinds. The last group is hidden until **Show unavailable parts** is enabled. Within an availability group, catalogue order is stable; the **Recent** collection uses recency instead. Checking **Available only** clears unavailable reveal, and checking **Show unavailable parts** clears available-only, so the controls never imply contradictory results.

Availability comes from the existing mission inventory snapshot. Revealed mission-unavailable tiles say **Not in this mission** and cannot be clicked or dragged into placement. Exhausted supplied kinds show **0 left**. The sandbox exposes every kind until its existing technical part limit is reached, when tiles say **Scene limit reached**. Revealing or favoriting a kind never grants stock.

Each tile keeps its native placement button and Favorite button. Its default width and height are visible in scene pixels. A native **About** disclosure provides the full purpose and material description on keyboard, pointer and touch; these descriptions also label the placement button through `aria-describedby`. The icon is decorative inline SVG. Unavailable tiles retain readable stock/reason text and working About/Favorite controls.

Filters change visibility without unmounting the keyed catalogue tiles. Selection is independent of the filter, and disclosures remain open when their tile is temporarily hidden. Favorites and the last 12 selected kinds retain the existing `kinetic.library-preferences.v1` storage format. Search, collection and disclosure state remain local to the mounted library; they are not room edits.

About and Favorite stack in narrow panels so each target remains at least 44 CSS pixels. In the short portrait sheet, a single-column horizontal tile keeps the placement button reachable without changing the sheet, notice or transport reserves. Normal library cards remain in the existing responsive grid.

## Metadata provenance

`library-metadata.ts` creates one normalized index when the module loads. Query words are normalized once per filter evaluation and all must match. Search includes kind identifiers, catalogue names/categories, dimensions, implementation-backed purpose text and curated synonyms. Accents, case, punctuation and camel case normalize consistently. There is no network search or per-frame catalogue indexing.

Existing catalogue `detail` strings supply the purpose for mechanism families. `library-base-metadata.ts` supplies physical-purpose descriptions for the older base parts that lack detail strings. `library-feature-terms.ts` adds terms such as **cog**, **sheave**, **fulcrum**, **tether**, **oscillator** and **inverter**, derived from the corresponding implemented part features. Coverage tests require a nontrivial purpose and matching default geometry for every actual catalogue kind.

Material labels are deliberately limited to named materials:

| Catalogue kinds                         | Material label         | Additional search terms |
| --------------------------------------- | ---------------------- | ----------------------- |
| Brass ball                              | Brass                  | metal                   |
| Wooden crate, Timber track              | Wood                   | wooden, timber, lumber  |
| Glass marble                            | Glass                  | catalogue name          |
| Steel bearing, Steel rail, Steel peg    | Steel                  | metal, ferrous          |
| Iron weight                             | Iron                   | metal, ferrous          |
| Rubber ball, Rubber post                | Rubber                 | catalogue name          |
| Cork ball, Brick, Foam block, Ice slide | Cork, Brick, Foam, Ice | catalogue names         |

Other kinds say **Material: not specified**. In particular, Steel magnet and Iron repeller names identify affected loads; they do not establish the device's own physical material. Icon colors and numerical density/friction are not used to invent material names. A search for steel may still find a steel-targeting device through its true name and purpose.

## Empty and asset states

The polite results region reports matching counts. Empty searches retain the existing **No matching parts. Change the filters.** text. Empty Favorites and Recent collections explain how to populate them. Mission-hidden counts explain that other parts are not supplied.

The catalogue and all tile icons are bundled, procedural data/SVG. There is no thumbnail fetch, external model dependency or asynchronous library load to fail, so this slice does not display artificial loading/error placeholders. Scene-renderer failure handling remains separate from discovery.

## Performance measurement

The source catalogue at base `6c7750c` contains 125 actual kinds. `kinetic-library-profile-runner.ts` works against both the preceding library and the updated library using only existing public controls in a fresh disposable room. It first measures a native placement in the initial Hamster express mission, then switches through the public selector to the sandbox so all actual catalogue rows can be laid out.

From `apps/games`, with a supported browser already installed:

```sh
KINETIC_TEST_ORIGIN=https://games.workbench-soft.com KINETIC_RELEASE_SHA=<deployed-commit> node scripts/kinetic-library-profile-runner.ts
```

Omit `KINETIC_TEST_ORIGIN` for the local Worker at `http://127.0.0.1:8787`. The optional release SHA checks the live release marker before profiling. The runner checks that an available release marker is unchanged afterward.

The output separates these measurements:

| Measurement                                                | What it includes                                                                                                        | What it does not establish                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Actual catalogue row and DOM element counts                | The real mounted Preact library                                                                                         | A fictional 200+ production catalogue                                            |
| 24 native query samples, median/p95/maximum input-to-paint | Input capture through two animation frames, including scheduling and result layout                                      | Pure JavaScript execution time or guaranteed hardware-independent latency        |
| Placement-to-inventory paint                               | Public placement, server/transport response and painted stock update                                                    | An isolated client commit or server processing duration                          |
| 256-replica synthetic DOM stress                           | Real tile trees copied into an isolated page, unique description IDs, DOM construction/layout and native text filtering | Preact reconciliation, real additional catalogue kinds or simulation performance |

The synthetic fixture is labelled in the output and never modifies the real workshop. It supplements the actual-library measurements; it cannot substitute for them. Its filtering intentionally performs simple text matching over cloned DOM, not the production search index.

The **Kinetic library profile** workflow runs the deployed baseline before building and profiling the candidate on the same hosted runner/browser. It preserves `baseline.json`, `candidate.json` and a calculated `comparison.md` in the `kinetic-library-profile` artifact, and publishes the comparison in the job summary. The baseline must expose a valid commit marker that remains unchanged through its run. The comparison requires the same actual catalogue row count and browser version; synthetic counts remain a separate measurement.

The default remains keyed, nonvirtualized rendering. Before acceptance, compare the deployed baseline and candidate on the same hosted browser, including the synthetic supplement. A repeatable actual-library input-to-paint p95 above 100ms, or an individual synchronous synthetic mount/layout above 50ms, warrants investigation. These are review thresholds, not flaky timing assertions. Do not add virtualization solely from a synthetic result: first identify whether indexing, reconciliation, layout, icons or another workload causes the delay. Any future virtualization must preserve native keyboard discovery and a usable accessible alternative.

No local Chromium binary is available in this execution workspace; browser evidence comes from hosted acceptance. The first [profile run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47341125305) passed on PR head `f1c5496`, using Chromium 159.0.8154.6. Its deployed baseline was `07bd79f`, and its candidate CI merge marker was `3440a6e`.

| First measured result                         | Deployed baseline |   Candidate |
| --------------------------------------------- | ----------------: | ----------: |
| Actual kinds / mounted DOM elements           |       125 / 1,042 | 125 / 1,794 |
| Actual input-to-paint median                  |            23.8ms |      24.3ms |
| Actual input-to-paint p95                     |            25.6ms |      25.7ms |
| Actual input-to-paint maximum                 |            30.2ms |      29.1ms |
| Placement-to-stock paint, including transport |          121.13ms |    131.54ms |
| Synthetic 256-replica DOM elements            |             2,096 |       3,632 |
| Synthetic synchronous mount/layout            |            17.2ms |      27.9ms |

The added descriptions increase DOM size, while the actual query p95 changes by 0.1ms and stays well below the review threshold. The synthetic layout result is also below its threshold. These results support retaining keyed, nonvirtualized controls. Artifact `15843143451` was downloaded and checked against SHA256 `82846d0fb65135057e4de79ab1657b06d74d2da1409988b2a95e4d558b2fa1ba`. This is preceding-head evidence when later parent integration runs exist; final acceptance still uses the latest required checks and screenshots.

## Acceptance coverage

Unit tests cover all actual-kind metadata, synonym/material/purpose queries, normalized multiword matching, honest unknown materials, mission reveal, exhausted/sandbox limits, stable available-first/recent ordering, blocked stale tile callbacks and native control descriptions. The architecture check includes every `kinetic-library-*.ts` script and keeps each source/test module at 100 lines or fewer.

`libraryDiscoverySmoke` creates independent desktop/mobile browser contexts and a disposable room. It covers native keyboard discovery, unavailable inspection, mutually exclusive availability filters, authoritative stock exhaustion reaching the peer, retained tile nodes and selected kind, disclosure state, scroll/focus preservation, persisted favorites/recent, native touch placement, minimum desktop panel width, six standard viewports, 320px reflow and 390×360 short-sheet controls. Axe checks run with the library open, and forced-colors evidence is captured separately. Existing drag/drop and placement acceptance remain in the main browser suite.

The main CI and deployed W07 browser runners invoke the new scenario. Screenshots use `w07-library-*.png`; performance output is printed as labelled JSON. Final acceptance includes actual screenshot review and the measured baseline/candidate comparison, not only unit or type-check success.

The compact workshop starts with the quick parts view. Expand the catalogue
using the panel header before exercising full collection controls; collapse it
again to confirm secondary options are hidden without losing the collection.
An explicitly expanded catalogue remains expanded after a wide-to-compact
resize, preserving the selected kind, search, tile identity and open details.
The desktop disclosure remains covered independently. See KUX10 in the
[mobile UX follow-up](../../../specs/kinetic-studio/mobile-ux-follow-up.md).
