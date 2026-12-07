# Changelog

## Unreleased

- Bound stalled release metadata requests so a download can be retried. Keep the
  download stream independent of the metadata deadline.

- Add independent document and production-style browser accessibility audits for
  the catalog, including every locale, light and dark themes, narrow layouts and
  keyboard language navigation. Keep the existing page, authentication and
  download assertions, and gate deployment on the complete authored UI directories.
