---
layout: ../../layouts/Guide.astro
title: Workspace tools — local Paint and printing
description: Launch the local editor and use separate proof and batch printing actions on Windows.
---

## Local Paint

In a configured Windows workspace, pull the latest changes to generate the !Paint root shortcut, or run `_run/paint.cmd`. It opens a loopback-only local editor. Close its launcher console to stop the server. Use `_run/paint.cmd --online` to open the hosted editor instead. AI fill requires a configured authenticated runner. See the [Paint guide](/docs/paint/).

## Print Mail

Print Test submits a proof and records it. Print Rest submits the outstanding copies for recorded proofs. Print All deliberately reprints today's orders without a proof step. Progress is recorded per attachment and preserves the requested copy count.

A submitted job is not proof that the printer finished. Check the physical printer before repeating a job, especially with Print All. These tools require the configured mail and printer environment.

## Commit quality: formatting and lint

The shared local hook formats staged files, then runs scoped lint where the
repository pins and declares the adapter: Ruff for Python, Oxlint for eligible
JavaScript and TypeScript, ShellCheck for shell paths explicitly listed in
the mise lint task, and markdownlint-cli2 for staged `.md` and `.mdx` files
when it is pinned and declared in that task. It passes exact paths, applies
no automatic lint fixes and uses a bounded timeout. Mixed web and Markdown
changes run both relevant checks. Unsupported adapters remain on main Checks.

A trusted checkout-based executor lets cloud agents with an approved shell
run the same exact-path format and lint tools. Use it only with trusted
repository configuration. Connector-only sessions cannot execute local tools.

GitHub API and web commits still bypass the local hook. A server-side API
commit operation is not available yet. Main Checks and AutoHeal remain the
fallback for direct API or web edits, unsupported adapters and unavailable
tools. Full project lint, tests and release gates remain on main; fleet
coverage and AutoHeal parity are still being rolled out.
