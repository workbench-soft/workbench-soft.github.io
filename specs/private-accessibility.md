# Private catalog accessibility

The catalog's authenticated page is authored frontend UI. Its existing page tests
check escaping and download destinations, but do not audit the rendered document
or its actual theme styles. The page must satisfy the shared frontend accessibility
contract without changing authentication, release selection or download behavior.

## Scope

- Preserve the existing page assertions and give the rendered page suite its own
  independent asynchronous `is accessible` test. Render the complete production
  document through the shared isolated SSR adapter, including its title, language,
  head and body. Await the no-argument `toBeAccessible()` matcher.
- Put authored UI tests in a complete `src/ui` directory and gate that directory,
  together with the complete browser test directory. Existing Access-token,
  release-selection, locale and download behavior tests remain intact.
- Serve the actual `page()` document with synthetic signed-in identity data. Check
  every supported locale, both browser theme preferences, and desktop and narrow
  widths using its authored CSS. Include keyboard language navigation and an
  independently audited initial state before further states.
- Browser fixtures own their servers and contexts, reject unexpected network
  operations and retain browser/console/resource failures. The fixture bypasses
  no production authentication endpoint: it invokes the pure renderer directly,
  without real credentials, accounts, releases or downloads.
- Fix any observed semantic, keyboard, target-size or contrast violations in the
  production renderer. Keep every shared rule enabled and unresolved contrast
  failing. Do not add retries or fake UI to make the audit pass.
- Pin the shared package to verified official release bytes and record its source
  and archive digest. Install from the frozen dependency lock in CI. Keep Private's
  manifest and lock independent from the root site and Games applications.
- Run existing lint, type and behavior checks, the complete authored UI discovery
  gate, and real-browser audits before the existing deployment job can proceed.

## Acceptance evidence

The unmodified baseline has 32 passing tests. The implementation has 33 passing
tests, including the independent full-document locale audit; complete authored UI
discovery, Worker/browser type checks, lint and the frozen install pass. The full
Chromium matrix passes all 39 audits: nine locales at two widths in both themes,
two unconditional initial audits, and keyboard language navigation. It uses the
official verified 0.1.3 archive documented beside the vendor files. Read-only peer
review found no blocker. Exact-head CI, merge and deployment verification remain
pending. This slice does not claim acceptance of Paint, Astro public pages,
Games, legacy Jekyll pages or native wrappers.
