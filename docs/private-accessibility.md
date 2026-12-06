# Private catalog accessibility checks

Private's authored UI is the complete document returned by `apps/private/src/page.ts`.
The server and browser suites call that renderer with synthetic identity text;
they do not access a real authenticated session or download an application.

The existing page assertions now live together in `apps/private/src/ui/page.test.ts`.
The `page` suite independently audits the entire document in every supported
locale through the shared isolated SSR harness. The original Access-token,
catalog-content, release-selection and download assertions remain in their
existing behavior suite.

Real Chromium checks serve the production document and inline styles. Fresh
contexts cover all locales at 1,280px and 390px, in both theme preferences, followed
by a keyboard language-navigation check. A separate initial scan is unconditional
in each theme suite. Unexpected HTTP/WebSocket operations and page, console and
resource errors are retained and fail the suite. Every browser context and owned
server is closed even when an audit fails.

`src/ui` is the complete authored UI test directory. Future rendered catalog suites
belong there. The discovery gate checks that whole directory and the whole `a11y`
directory; backend authentication and download tests are not treated as UI.
Worker and browser type checks use their respective platform libraries, and both
are included in `pnpm typecheck`.

From `apps/private`, after the existing root dependency installation:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm a11y:browser
```

The Private workflow runs these gates before its existing deploy job. The package
in `vendor` is an official release with an adjacent published digest and source
manifest. No test disables a rule or retries a failed scan, and incomplete contrast
continues to fail. Complete runtime acceptance is recorded in the implementation
spec once the final release and all checks have passed.
