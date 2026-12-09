# Paint final acceptance gate

This is a checklist for P19–P25 in the [normative delivery specification](paint-delivery-spec.md).
It does not replace the requirement-level register or mark any pending item verified.
A passing synthetic browser smoke is evidence only for the reported engine, version and cases.

## Published editor

The production smoke reconciles the independent checks proposed in [#721](https://github.com/workbench-soft/workbench-soft.github.io/pull/721).
It opens the real published React editor in isolated Chromium, Firefox and WebKit contexts and checks
raster/history, complex selection alpha, fill/eyedropper, project roundtrip and reload recovery.
It uses disposable synthetic projects, not private images, sharing or AI requests.

- A PR checks the locally built candidate in the same three engines. A daily or manual run checks
  the latest successful Pages deployment on main by default. A manual run can supply a Pages
  deployment run ID to verify a specific release.
- Live runs require an actual successful deploy step. The current smoke checks the served React
  document's `paint-release` marker against the deployed source SHA and compares the loaded engine
  bytes with the generated engine checked out at that SHA. Both checks run before and after the
  editing scenarios. The job summary links the deployment run and source SHA.
- A missing deployment fails before opening the live site. A missing or stale document marker or
  a mismatched engine fails the smoke. Releases built before the marker was added cannot pass the
  revised identity check. Use a reviewed revert through Pages for rollback so the rebuilt artifact
  carries its own source SHA.
- WebKit on Linux is not physical Safari/iOS, and the matrix is not a screen-reader or GPU test.

Record the exact workflow and job links, revision, version, engine digest, and failed or skipped cases.
Resolve failures and repeat the affected checks rather than widening tolerances or suppressing audits.

## Remaining release evidence

| Scope       | Required evidence before sign-off                                                                                                                                                                                             |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P01/P02/P19 | Physical Windows online and disconnected cold restart; cache, recovery, tools, import/export, keyboard and model parity; then retire the standalone fallback.                                                                 |
| P08/P09     | Authorized Gemini/private Inpaint and real upscale models on a fixed synthetic/consented corpus; masks, artifacts, quality, cancellation, CPU/GPU limits and unchanged project on failure.                                    |
| P20         | 8M-pixel canvas and maximum export workloads; startup, pointer-to-composite timing, FPS, memory, history and resource lifetime across repeated edits and long sessions. Record hardware, repetitions, raw samples and limits. |
| P21         | Actual desktop and mobile keyboard/touch/stylus, zoom/reflow, screen readers, focus, error/status announcements and WCAG 2.2 AA manual review in addition to automated scans.                                                 |
| P22/P23     | Physical Windows, Android and iOS, supported Chrome/Edge/Firefox/Safari; two independently authenticated devices, offline editing/reconnect and production recovery. Record real device/browser versions and results.         |
| P24         | Independent review of every P01–P25 requirement against one integrated release; unresolved mandatory items block full acceptance.                                                                                             |

See the [Windows cutover procedure](paint-react-cutover.md) and the
[collaboration release evidence](paint-collaboration-release.md) for existing evidence and its limits.
Use the [upscale resource evidence](paint-upscale-resources.md) as a deterministic allocation baseline,
not as neural quality or physical GPU evidence. The [real neural inference results](paint-upscale-real.md)
cover six small CPU cases plus actual General v3 8 MP editable and 24 MP export-only inference, but not physical GPU or general quality. P25 also requires the integrated
color correction workflow, real-image quality, accessibility, collaboration and recovery acceptance.

## Release, recovery and rollback

1. Freeze the candidate source and record site and service revisions, generated asset hashes, schema
   compatibility and the exact required checks. Keep the current production revision as the rollback reference.
2. Verify disposable local and shared project export/reopen, pending outbox recovery and authorized fresh-device
   restore. Keep existing browser storage and model caches intact. Never upload artwork without consent.
3. Confirm all required gates and review the actual published site and backend revisions, then run the
   production matrix and two-device acceptance. Report any skipped job or superseded deployment explicitly.
4. If a regression occurs, stop further rollout and preserve affected project exports and evidence.
   Use reviewed revert PRs or the existing service deployment runbook, with compatible schema and private
   assets preserved; do not reset rooms, IndexedDB, or model caches as a rollback shortcut.
5. Re-run recovery, authorization, release identity and production smoke on the restored revision.
   Record the incident, the actual rollback SHA, deployment links and remaining defects in the register.

The [service runbook](../apps/paint/README.md) and [versioned collaboration guide](paint-versioned-collaboration.md)
govern server-side recovery; a UI rollback alone is not proof of shared-data compatibility.
