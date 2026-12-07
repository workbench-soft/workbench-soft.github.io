# Accessibility checks provenance

Development dependency: `@workbench-soft/accessibility-checks` 0.2.1.

- Immutable release: `accessibility-checks-v0.2.1`.
- Source commit: `01d2b03e0f6f6a6db61131fcd80326fa1a0c1d8a`.
- Package tree: `8fc82ddebbdd5a5560aee083fc240aaf36066175`.
- Archive: `workbench-soft-accessibility-checks-0.2.1.tgz`, 375,824 bytes.
- SHA-256: `eb7e34d188abb66272378f273a41c305a191bb68cfd4875ef76f4e77723b00d8`.
- All 125 packed paths are listed in the adjacent source manifest.
- The archive was downloaded from the tagged workspace release, verified with its
  published checksum, and transferred unchanged into this repository.

The 0.2.1 interaction contract requires a dedicated rendered accessibility audit
per interaction and recognizes the actual Preact DOM renderer. Proven logic-only tests remain outside that audit requirement.
Native accessibility and browser contrast still require separate verification.
