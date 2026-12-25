# Accessibility checks provenance

Development dependency: `@workbench-soft/accessibility-checks` 0.2.16.

- Immutable release: `accessibility-checks-v0.2.16`.
- Source commit: `5830526e741e4919652785df9d15baed7d497236`.
- Package tree: `36f806e83392cbea27de10400e63350ea21a57bf`.
- Archive: `workbench-soft-accessibility-checks-0.2.16.tgz`, 393,197 bytes.
- SHA-256: `5fc5e877b35de5506653b4d66ae73e8e1c9f2458d8aa8a93e49a2cfa163e2aa8`.
- All 150 packed paths are listed in the adjacent source manifest.
- The archive was downloaded from the tagged workspace release, verified with its
  published checksum, and transferred unchanged into this repository.

The interaction contract requires a dedicated rendered accessibility audit
per interaction and recognizes the actual Preact DOM renderer. Proven logic-only tests remain outside that audit requirement.
Native accessibility and browser contrast still require separate verification.
