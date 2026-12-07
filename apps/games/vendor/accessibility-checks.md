# Accessibility checks provenance

Development dependency: `@workbench-soft/accessibility-checks` 0.1.8.

- Immutable release: `accessibility-checks-v0.1.8`.
- Source commit: `9e464b5d4608ebd2dd950eab4e7b221b014ba3bf`.
- Package tree: `a8cbba995cd1febaf014078798db6155ba50bb98`.
- Archive: `workbench-soft-accessibility-checks-0.1.8.tgz`, 350,993 bytes.
- SHA-256: `b2840fc2504ce254c7fcb52b8fb7bd8856edd64d6169280663b33626c8f98dc1`.
- All 90 packed paths and modes match the released source. The only normalized
  file is `package.json`, where pnpm formats JSON and omits `packageManager`.

`mise run vendor` reproduces identical tar contents. Its gzip OS byte differs
between Linux and the Windows release runner, so this directory retains the
unchanged published archive, source manifest and checksum instead of repacking.
The release recognizes pure Web Storage calls, Intl data and React Native
Platform metadata; mutations, opaque helpers and actual rendering remain in the
coverage gate. The matcher keeps the released scanner and all existing rules.
Behavioral assertions, source directories and browser states are preserved.
Package integrity alone does not certify the UI or complete native acceptance.
