# Changelog

## Unreleased

- Give each catalog and download recovery state its own accessibility audit, with
  `@workbench-soft/accessibility-checks` 0.2.13, over all of `src` and `a11y`. Each language runs in the light
  and the dark theme, and a new language joins without a test edit. (WBS-40)

- Bound stalled release metadata requests so a download can be retried. Keep the
  download stream independent of the metadata deadline.

- Add independent document and production-style browser accessibility audits for
  the catalog, including every locale, light and dark themes, narrow layouts and
  keyboard language navigation. Keep the existing page, authentication and
  download assertions, and gate deployment on the complete authored UI directories.
