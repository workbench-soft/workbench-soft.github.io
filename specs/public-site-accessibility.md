# Public Astro site accessibility

## Purpose and scope

Implement the public website portion of the organization frontend accessibility
specification. The starting public templates were verified against main
`0b48a64b4da342b5b444d6eb57a8d7a318ae3382`. The existing build produces 949 pages
from localized templates, guides and the application catalog.

This slice covers the authored Astro studio pages and their real client scripts:
the landing page, navigation and language menus, project disclosures, command
palette, contact form, tools and application catalog/detail pages, testers,
guides, about/privacy, astrology pages and the 404 presentation. Paint is tracked
in its own accessibility specification. Games, the Private catalog, legacy
Jekyll/HTML sites and native applications retain their separate rollout entries.

## Independent tests and discovery

Every rendered frontend suite must have an independent asynchronous test named
`is accessible`, with an awaited no-argument `toBeAccessible()` assertion. Keep
existing behavior assertions and actual production renderers. A suite must make
an unconditional first audit before iterating any additional state matrix.

Directory discovery must include all authored frontend test roots and newly
added tests. Processing, metadata, server and business logic do not acquire
invented user interfaces. Unresolved source classification remains a failing
review item; do not replace complete discovery with a historical file allowlist.

Use the immutable verified shared package, its source manifest and checksum,
binary vendor attributes, exact browser dependency and frozen lockfile. Reuse
the root integration from Paint when it is delivered; do not overwrite or
silently omit that editor's pending tests.

## Production browser coverage

Serve the real Astro build, including the generated CSS, self-hosted fonts,
scripts, images and media. Audit both supported color preferences and meaningful
desktop/narrow layouts. Include a localized baseline for every supported locale,
and preserve the actual language picker navigation.

| Suite             | Required states and behavior                                                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio landing    | Initial page, scrolled sections, visible engineering/project content, footer and narrow layout.                                                                               |
| Navigation        | Section, Games, Tools, Sites and language menus; keyboard opening, Escape and focus restoration; anchored navigation and narrow menu layout.                                  |
| Project content   | Visible and expanded project groups, additional feature disclosure, actual image/media presentation and links, and keyboard access to revealed content.                       |
| Command palette   | Initial populated list, matching and empty results, arrow selection, keyboard activation, Escape/close, focus transfer to selected content and narrow layout.                 |
| Contact form      | Empty validation, filled form, pending submission, successful response, rejected/malformed response, keyboard shortcut submission, copied-address feedback and narrow layout. |
| Catalog and tools | Tools, application catalog and representative detail states, including their actual links, metadata and supported controls.                                                   |
| Content routes    | Tester page, guide index/article, about, privacy, astrology index/article/today, and authored 404 page.                                                                       |

Each independent state owns a fresh context unless a test explicitly verifies a
continuous user journey. Wait for observable production readiness and supported
reduced-motion behavior. Then let the shared matcher settle DOM changes, fonts,
animations and visible frames. Renderer crashes, timeouts, missing resources and
empty/hidden output remain failures. Do not use arbitrary sleeps, scan retries,
test-only CSS or rule exclusions.

Keep both contrast violations and unresolved contrast as failures. Fix actual
text/control geometry, accessible names, focus behavior and color surfaces in
production. Any demonstrated scanner defect requires a separate shared fix with
positive and negative real-browser evidence before consumer acceptance.

## External boundaries

The fixture may serve only its owned build and explicitly declared service
operations. The contact form uses the actual renderer and submission code, with
the exact FormSubmit request intercepted at the network boundary. Validate the
method, URL and submitted schema, and return the documented success/failure
contracts. Never send a test message to the live contact service.

All undeclared HTTP/WebSocket requests, unexpected console/page errors, failed
resources and renderer crashes are recorded persistently and fail the relevant
test. Expected failure-state diagnostics must match that specific controlled
operation; they cannot suppress unrelated errors. Close every owned context,
browser, server and pending service fixture even when an assertion fails.

Do not replace the page, dialog, list, form or artwork with synthetic markup to
satisfy an audit. Data supplied at a genuine service or build-data boundary must
retain the production schema and exercise the actual authored interface.

## CI and delivery

Keep the normal lint, format, type, test and production-build gates. Add the
public-site browser suites to the required Pages accessibility job, alongside
the separately maintained Paint matrices and original editor behavior programs.
Pages deployment must depend on successful accessibility, normal checks and
build results for the same revision. Include all harness, source, shared archive
and configuration inputs in affected-path discovery.

Deliver through a reviewed PR with green exact-head checks, then verify the main
workflow and actual deployment. A passing public-site matrix does not certify
other applications or native platforms in the repository.

## Current status

The candidate contains 22 independent browser suites: navigation, projects,
palette, contact and public routes, each in light/dark mode at desktop/narrow
width, plus two intermediate-width Spanish navigation cases. The route matrix covers every supported locale, localized content
templates, all application detail pages and the astrology/404 presentations.
The harness serves the actual production build and preserves JSON audit results
and screenshots on failure. FormSubmit requests are intercepted, their complete
payload and headers verified, and pending/success/rejected/malformed responses
are owned by the fixture. No test can send a live contact message.

The public browser gate runs independently alongside Paint in Pages; deployment
requires both gates, the normal checks and the build. Complete browser-directory
discovery currently passes. The production build still creates 949 pages and
strict types pass. The shared source classifier's unresolved Paint reviews and
the hosted public-site browser matrix remain required pending gates.

The first hosted matrix found insufficient light-mode project-link contrast,
visible search text missing from its accessible name, and unresolved text over
gradients. The candidate darkens light-mode project accents and places hero,
service, engineering and contact text on solid production backgrounds. The hero
canvas remains outside the text panel. Contact inputs use each theme's background.
Search and palette-close names include their visible shortcuts. Empty palette
results appear as a status message outside the listbox, and screenshots retain
the suite name so later-state failures remain distinguishable.

These repairs still require the next hosted scan in every supported theme and
width. The latest Paint fixes are integrated without removing its tests or gates.
No public-site accessibility acceptance is claimed until those exact-revision
checks and the merged-main deployment are verified.

Hosted run 47441677713 reached later interaction states. It found language-code
name mismatches, weak selected-result captions, an astrology button background
overridden by the shared button style, and long translated text outside its
painted surface. The follow-up retains every audit and repairs those production
styles. Decorative paint must remain behind readable surfaces; hover decoration
must not change the background under the text. Failure evidence also records
text rectangles and ancestor styles, so unresolved scanner findings can be
distinguished from actual clipping without weakening the matcher.

Run 47444532947 builds the revised site and passes browser discovery, but its
public browser job is cancelled without retained results. The 22-case matrix,
including both 520-pixel Spanish navigation cases, therefore remains pending.
Evidence upload now runs on every completed job path, including cancellation
when the runner can still execute cleanup. The latest independently reviewed
Paint focus-readiness fixes are integrated for the next exact-revision run.

## Follow-up on the production hero

Hosted run 47436656022 retained no reported contrast violations at the initial
home state, but its scans could not determine hero contrast because the ancestor
pseudo-element supplied a fade behind the copy. The fade is now an ordinary
decorative element, with the same position, paint and stacking order. The actual
canvas, opaque text panel, controls and production style tokens remain in place.
The run's JSON and screenshots were inspected; all 20 cases remain unaccepted
until the revised production rendering and later interaction states pass CI.

The rerun of 47447868793 at head 3fa9e5b passes eighteen of twenty-two
rendered cases. All four failures occur in the palette immediately after Escape,
before the test observes the dialog's closed state. Closure and the exact
restored focus target now use bounded polling of the real DOM. Selecting a
result similarly waits for actual closure and focus on the selected card. No
keypress, focus assignment, audit retry or scanner exception is added. These
four cases and the overall program remain unaccepted until a successful run.

Run 47454575711 at `c7ff81b` still fails all four palette cases: Escape
leaves the dialog open after a nonempty search. Chromium's search-field default
clears a nonempty value and consumes Escape before the dialog's close request.
The production palette now handles Escape explicitly and prevents that default,
using the same native `close()` operation as its close button. The browser
journey retains the failing unmatched-query case and also verifies one-press
dismissal from empty and matching queries, including actual restored focus and
an accessibility audit before and after each dismissal. This change still
requires the next actual hosted matrix; the test does not assign focus or
repeat Escape to obtain a passing result.

The browser behavior is documented in Chromium's
[search input handler](https://chromium.googlesource.com/chromium/src/+/f50f372d7a7ba63d24b0b5aef7a4aec791e19c19/third_party/blink/renderer/core/html/forms/search_input_type.cc).
