# Paint collaboration step 6 release evidence

Date: 2026-12-05, Australia/Sydney. Status: **verified for delivery step 6**. Final PR/main checks, actual site/service deployments and the complete shipped-client journey passed.

This records the third-from-last delivery step, **Integrate collaboration end to end**, in the [delivery register](paint-delivery-spec.md). The [versioned collaboration guide](paint-versioned-collaboration.md) defines behavior and recovery limits. Historical v1 evidence remains in the register.

## Exact source

[PR #812](https://github.com/workbench-soft/workbench-soft.github.io/pull/812) merged as [`c49db1a107146dc27be0fc127006cef1a5560810`](https://github.com/workbench-soft/workbench-soft.github.io/commit/c49db1a107146dc27be0fc127006cef1a5560810). Its tree is `9e18b64bb0dda25021112bcbf95920a5f75295f1`, identical to the final checked PR merge tree. Main through `8699e6c964f412a307939a9050c98532d816b6d3` was reconciled without overlapping changes.

The generated editor engine SHA-256 is `8ae9fd2cb071b0d48ba1efaae1f146106c0f6067182b44fa28de4b5749fa6dd9`. Full-site and Paint-only builds produce the same engine bytes. Generated parity and the 100-physical-line limit for authored feature modules are permanent test gates.

## Final PR checks

All runs checked out merge `dcb3fd9d6309401c87dde227ee57038d3fec5089`, with the exact tree above.

| Workflow                | Evidence                                                                                           | Result                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Pages                   | [47353314552](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47353314552) | Passed checks and full-site build                                      |
| Games                   | [47353314452](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47353314452) | Passed Games build and both heap profiles; Edge/site checks            |
| Paint service           | [47353314421](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47353314421) | Passed service checks and complete authenticated v1/v2 browser journey |
| Paint browser quality   | [47353314562](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47353314562) | Passed static, published React and disconnected compiled React modes   |
| Paint real AI inference | [47353314726](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47353314726) | Actual SlimSAM inference passed without fallback                       |

Pages verified 2,194 tests across 331 files, strict editor/model-cache types, repository lint/format and Astro diagnostics across 1,795 files: zero errors or warnings, with one retained legacy unload deprecation hint. Games verified 2,535 tests across 415 files. The service passed 44 tests against actual workerd, SQLite Durable Objects and private R2 emulation, plus lint/types/build and a deployment dry-run.

The browser matrix includes keyboard operation, focus containment/return, reduced motion, narrow layouts and axe-core WCAG 2.2 AA checks. Its permanent 320×480 forward/reverse Tab regression failed before the dialog-scrolling correction and passes the released implementation.

Actual SlimSAM photo IoU measurements were 0.9194438 and 0.8559150. This verifies that model and those fixtures. Deterministic AI fixtures in the collaboration journey separately verify final-result transport, masks, preconditions, dimensions and recovery; they do not establish general model quality.

## Main checks and deployment

Main revision: `c49db1a107146dc27be0fc127006cef1a5560810`.

| Workflow              | Evidence                                                                                           | Result                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Pages                 | [47354548082](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548082) | Passed checks, build and actual deployment                                                     |
| Paint service         | [47354548085](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548085) | Passed checks, authenticated browser journey, actual deployment and exact release verification |
| Paint browser quality | [47354548144](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548144) | Passed all three browser modes and both builds                                                 |
| Games                 | [47354548086](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548086) | Passed Games checks/build/deployment and both heap profiles; Edge/site checks                  |

Real-AI CI has no push trigger; its final PR run covers the identical tree. A green workflow with a skipped deployment is not release evidence.

The [actual Pages deployment step](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548082/job/145116502564#step:3:1) succeeded with `pages_build_version` equal to the exact main revision above. The [service deployment job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47354548085/job/145116192761) completed private-asset provisioning, deployment and verification of that same release. Main repeated the root, service and Games test counts above without failures.

## Shipped-client verification

The complete independent-context Chromium 134.0.6998.35 journey passed against [Paint](https://workbench-soft.com/paint/) and its actual authenticated service. Preflight verified the exact deployed release above and the shipped engine SHA-256. The journey used the shipped React UI, Canvas engine and private assets, with no model/Worker or provider substitution. Read-only observations and native project exports verified the accepted artwork; one synthetic asset upload was deliberately delayed to create a stale-result race.

All eleven outcome groups passed:

- At 320×480, forward/reverse Tab wrapping kept focus visible, Escape returned focus, consent remained unchecked and no room or asset write occurred before consent.
- Actual v2 consent, sharing and editor joining worked; an unauthenticated private-asset read was denied.
- Completed selection bounds and keyboard clearing reached the authenticated peer without another pointer movement.
- Layer add/duplicate/merge/delete, properties, ordering and author-local structural history converged.
- Bold/italic editable text, rasterization, retained originals, transforms and Undo preserved exact editable state and pixels.
- Selection copy, fast Smart Selection/movement and clone shared their completed results.
- Offline edits remained queued and replayed to exact server-confirmed artwork after reconnect.
- Checkpoint, old-generation quarantine, automatic read-only recovery, native export/Leave, explicit current-version reopening and retained-version restore passed. Stored document, confirmed document and outbox proofs remained unchanged across recovery export and leave.
- Viewer pointer/command bypass attempts were denied, and owner revocation disabled an active viewer.
- A delayed stale immutable result was rejected without changing accepted peer artwork; its layered export and automatic export-only recovery preserved the rejected result.
- After every earlier client closed, a fresh viewer with an empty shared cache restored matching pixels, stable IDs/order, layer properties, editable metadata and original raster sources through the native export action.

The final run reported no uncaught browser errors and exited successfully. Its synthetic room was removed with HTTP 204. The initial test attempt had stopped at a harness navigation assumption: automatic startup had already opened recovery, so the normal export/Leave flow was required before opening saved projects. The corrected helper also uses the viewer's supported export action instead of a writer-only source API. No application change or weakened convergence assertion was needed; the complete journey reran from a new room, and both synthetic rooms were removed successfully.

## Measured performance

The [controlled startup benchmark](paint-editor-performance.md) retains all 30 samples and the resource inventories. Startup JavaScript requests fell from 215 to 1, HTTP response bytes from 217,173 to 83,380, gzip JavaScript body bytes from 166,199 to 83,141, and median editor readiness from 275.3 to 72.0 ms. These are alternating fresh-context static-shell measurements over local HTTP/1.1; they are not production CDN or physical-device measurements.

The compiled React 7.68 MP drawing run measured 0.4 ms median and 3.2 ms p95 input-to-composite latency across 24 samples, with at most 2,432 dirty pixels.

## Acceptance boundaries

The complete authenticated local-service journey covers all-client closure, complete persisted service restart and a fresh viewer restoring exact accepted artwork. Production QA does not force a service restart. Physical Windows/device checks, manual assistive-technology acceptance, comprehensive model/provider quality, long-session budgets and the remaining P19–P24 work belong to later delivery steps. This record covers the selected collaboration feature; the entire Paint specification remains separately tracked.
