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
