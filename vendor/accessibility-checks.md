# Accessibility checks source proof

The candidate development dependency is the official [accessibility-checks-v0.1.10 release](https://github.com/workbench-soft/workspace/releases/tag/accessibility-checks-v0.1.10).
The adjacent archive, SHA-256 file and source manifest are unchanged release assets.

- Source commit: `09dc08e28b9cd57961b1e32ae8bcbc5d8115de86`.
- Archive: `workbench-soft-accessibility-checks-0.1.10.tgz`.
- Size: 353,447 bytes; SHA-256: `25f2a1d584ee0f708a9d3c741d0a4decac206d8bf91d1b8cf0c0c46f6014557d`.
- Manifest records 93 packaged paths and source identities. Manifest and checksum
  hashes were verified against the immutable release metadata, independently from
  the authenticated release artifact and the authorized Workspace transfer job.
- The archive SHA-512 integrity was computed from the actual bytes for the frozen lockfile.
  The package has the same pinned TypeScript 6.0.3 runtime dependency as 0.1.7.

No public workflow needs access to the private Workspace repo. The diagnostic
runs the full original DOM and browser roots with the 180-second bound.
Frozen install and complete discovery must pass before integrating the candidate.
No package, rule, coverage root or timeout is suppressed.

## First full candidate discovery

[Run 47615331450](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47615331450)
completed DOM discovery in 157.79 seconds (maximum RSS 2,754,136 KiB; exit 1),
within the existing 180-second bound. Browser discovery passed in 0.40 seconds.
The two reported errors concern parameterized suite structure in pure project
PNG validation and architecture data tests. Move their parameterization to
individual cases under unconditional suites, preserving every input, assertion,
and mock restoration. Neither suite renders UI or performs user interactions;
no accessibility assertion, rule or source root is removed. Re-run full discovery
and the refactored cases before integrating the candidate into the parent PR.
