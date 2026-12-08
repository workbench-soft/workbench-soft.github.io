# 11 — Единый реестр задач и параллельных сессий

Срез 2026-12-03. Все 25 issue открыты на момент сверки.
Этот реестр связывает существующие задачи, а не создаёт новый дублирующий backlog.
Нормативные критерии — разделы 01–07, 09–10; доказательства — [08-status](08-status.md).
Статус issue и активные PR перепроверять перед началом каждой сессии.

## 1. Основные пакеты W01–W15

- [W01 / #379](https://github.com/workbench-soft/workbench-soft.github.io/issues/379) — P0: hardening, timing, capacity, telemetry, CI; PR #364 закрывает только бюджет запуска.
- [W02 / #380](https://github.com/workbench-soft/workbench-soft.github.io/issues/380) — P0: схемы, стабильные ID, versioned protocol, validation; PR #409 — начальный room record.
- [W03 / #381](https://github.com/workbench-soft/workbench-soft.github.io/issues/381) — P1: механика, реальные joints и каталог; согласовать W02/W04.
- [W04 / #382](https://github.com/workbench-soft/workbench-soft.github.io/issues/382) — P1: электричество, пневматика, field mechanisms; полная физика и тесты.
- [W05 / #383](https://github.com/workbench-soft/workbench-soft.github.io/issues/383) — P0, PARTIAL: 115-mission curated runtime shipped in [PR #779](https://github.com/workbench-soft/workbench-soft.github.io/pull/779); CI, deployment and [live production verification](evidence/w05-production-ca67b413.json) passed. Only independent C02 human playtests remain: ≥5 participants unfamiliar with implementation per chapter and ≥80% unaided tutorial completion. See [release evidence](08-status.md) and [playtest protocol](../../apps/games/docs/kinetic-campaign-playtest.md).
- [W06 / #384](https://github.com/workbench-soft/workbench-soft.github.io/issues/384) — P1: Generator V2, diversity, stable seeds и bounded validation.
- [W07 / #385](https://github.com/workbench-soft/workbench-soft.github.io/issues/385) — PARTIAL: Preact controls, favorites/recent (#411), library drag/drop (#423) and grid snap (#422) are merged; camera/gear-rack snap merged in #787. Responsive/resizable panels (#790) and the fresh-mobile V2 smoke follow-up (#791) are verified through final-source deployment, production browser checks and screenshot review ([evidence](08-status.md)). Multi-selection and atomic translation (#793) are verified through final-head CI, actual deployment, exact-source production acceptance and reviewed screenshots ([group evidence](evidence/w07-groups-cf597e97.json), [release notes](../../apps/games/docs/kinetic-editor-groups.md)). Persisted author-specific Undo/Redo (#798) is verified through final-head CI, actual deployment, exact-source production acceptance and reviewed screenshots ([history evidence](evidence/w07-history-ec55c314.json), [history controls](../../apps/games/docs/kinetic-editor-history.md)). Atomic group Duplicate/Delete in shared rooms and local projects (#810) is verified through final-head CI, actual deployment, exact-source W07/W10 production acceptance and reviewed screenshots ([group-action evidence](evidence/w07-group-actions-07bd79fd.json), [controls](../../apps/games/docs/kinetic-editor-group-actions.md)); shared rooms retain author-specific Undo/Redo, while local projects use saved revision recovery. Clipboard and complete keyboard/touch 30-part and 100-part project workflows (#811) are verified through final-head CI, actual deployment, exact-source production and reviewed exported bytes/screenshots ([clipboard evidence](evidence/w07-fragments-881da56d.json)). Library discovery (#817) is deployed and verified ([library evidence](evidence/w07-library-discovery-3ee6b279.json)). Remain endpoint/rotation/alignment tools, placement preview, step/speed/trace/replay integration, selected-card forced-color correction, physical-device/manual accessibility and final combined native zoom acceptance.
- [W08 / #386](https://github.com/workbench-soft/workbench-soft.github.io/issues/386) — PARTIAL: the V03 local mixer and simulation audio shipped in [#805](https://github.com/workbench-soft/workbench-soft.github.io/pull/805), with recovery, Preview/Retry, session-only storage feedback, deferred synthesis and measured scheduling improvements in [#815](https://github.com/workbench-soft/workbench-soft.github.io/pull/815). [#825](https://github.com/workbench-soft/workbench-soft.github.io/pull/825) completes the production runner's early-request guards and keyboard re-entry verification. [#827](https://github.com/workbench-soft/workbench-soft.github.io/pull/827) corrects sender readiness in the separate group-restore fixture; [exact-source W07 verification](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47367150475) passes without changing its assertions or product behavior. The software release and supported automated acceptance are verified on deployed source `6584a28107a3b006b73559042f975a1819c74829`: final-head CI, the actual Games deployment, and Chromium/Firefox/WebKit production runs with matching before/after source markers all pass. See [completion evidence](evidence/w08-audio-completion-6584a281.json), [status](08-status.md) and the [audio guide](../../apps/games/docs/kinetic-audio.md). Unchanged-frame native writes fall 54,000→0 and extra quiet-state timers 150→0; existing defaults, protocol and 8+4+2 voice/0.352 gain bounds remain. Native 100%/200%/400% zoom passes its automated gate. Physical listening/output latency, real iOS/Android OS interruptions and NVDA/VoiceOver/TalkBack acceptance remain human checks. V01/V02 art/models/LOD remain a separate scope; the parent issue stays open.
- [W09 / #387](https://github.com/workbench-soft/workbench-soft.github.io/issues/387) — P0: авторитетная коллаборация N01–N04, четыре режима N05–N08 (P1), PRG recovery.
- [W10 / #388](https://github.com/workbench-soft/workbench-soft.github.io/issues/388) — P0, PARTIAL: #800 ships named IndexedDB projects, protected revision/migration recovery, prepared offline reopening, compatible local run replay and versioned personal-progress export/preview/merge. Evidence in [08-status](08-status.md). Remain authenticated account/profile sync, physical-device/native lifecycle and shared PRG acceptance; no parent closure.
- [W11 / #389](https://github.com/workbench-soft/workbench-soft.github.io/issues/389) — P0/PARTIAL: guided practice shipped in [#831](https://github.com/workbench-soft/workbench-soft.github.io/pull/831), with acceptance fixes [#834](https://github.com/workbench-soft/workbench-soft.github.io/pull/834) and [#835](https://github.com/workbench-soft/workbench-soft.github.io/pull/835). Final live release `d46168e9` is verified in [release evidence](../../docs/evidence/kinetic-tutorial-release-d46168e9.json) and [08-status](08-status.md). Landing, map, broader progression/results/platform and independent P01 human acceptance remain open; #413 and #416 remain merged/deployed.
- [W12 / #390](https://github.com/workbench-soft/workbench-soft.github.io/issues/390) — P1: создание и публикация уровней, проверка решений, share/fork, moderation.
- [W13 / #391](https://github.com/workbench-soft/workbench-soft.github.io/issues/391) — P0: EN/RU, WCAG, keyboard/touch, screen reader, реальные устройства.
- [W14 / #392](https://github.com/workbench-soft/workbench-soft.github.io/issues/392) — P0: identity/capabilities, abuse, fuzz, quotas, retention, runbook.
- [W15 / #393](https://github.com/workbench-soft/workbench-soft.github.io/issues/393) — P0: независимая приёмка всех требований, нагрузка, rollback, production smoke.

Не закрывать целый W-пакет после одного PR. Полный перечень критериев
и зависимости между W-пакетами сохраняются в [07-execution](07-execution.md).

## 2. Десять обязательных этапов persistence/recovery (P0)

- [PRG-S01 / #399](https://github.com/workbench-soft/workbench-soft.github.io/issues/399) — PARTIAL: #409 merged/deployed; durable room schema v1 and legacy backup/migration. #800 adds local project/progress adapters, protected v1 migration copies, source project/mission metadata and 20 real recovery fixtures. Full PRG01 contract and cross-mode integration remain open. Родители W02/W10.
- [PRG-S02 / #400](https://github.com/workbench-soft/workbench-soft.github.io/issues/400) — PARTIAL: #375 и #414 merged/deployed; commit-before-broadcast, staged edits. #425/#436 add actor-scoped durable design receipts; remain transport/round/run/turn receipts, retention and history. Зависит S01, согласовать S03. Родитель W09.
- [PRG-S03 / #401](https://github.com/workbench-soft/workbench-soft.github.io/issues/401) — PARTIAL: #429/#430/#434/#443/#445/#477 merged and deployed; browser identity, private access, invitations and revocation. Remain native secure credentials, owner recovery, invite cancellation, participant/socket quotas. Зависит S01; согласовать S02. Родители W09/W14.
- [PRG-S04 / #402](https://github.com/workbench-soft/workbench-soft.github.io/issues/402) — PARTIAL: #450/#482/#484/#487/#489 merged; IndexedDB single-flight, revision handshake, exact replay and rejected drafts/retry. Remain multi-command offline queue, delta/epoch filtering, transport receipts and fault acceptance. Зависит контрактов S01–S03. Родители W09/W10.
- [PRG-S05 / #403](https://github.com/workbench-soft/workbench-soft.github.io/issues/403) — OPEN for remaining authoritative room/checkpoint acceptance. #800 adds the local companion: deterministic tick/input replay, active budget, paused recovery, winning-tick/mission validation, revision/stamp checks and a four-second checkpoint scheduling target. This does not close room restart/hibernation or 2/4/12-player latency/rollback acceptance. Зависит S01/S02. Родители W01/W09; local adapter W10.
- [PRG-S06 / #404](https://github.com/workbench-soft/workbench-soft.github.io/issues/404) — PARTIAL: #800 preserves completion identities and versioned best local results; adds guest export/preview/idempotent merge, interrupted-import recovery and explicit local deletion. Imported results remain personal/unverified. Authenticated cross-device profile/account sync and independent progression acceptance remain open. Evidence in [08-status](08-status.md). Зависит S01/S03. Родители W10/W11.
- [PRG-S07 / #405](https://github.com/workbench-soft/workbench-soft.github.io/issues/405) — PARTIAL: #1370/#1371/#1373 delivered isolated real four-peer victory, disconnected contributor credit, viewer/idle exclusion, cross-device guest transfer and retained room credits after erasure. [Acceptance 47999204597](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47999204597) on `d9ecf71577e737ff988a9e840d0c6efdd5c755d9` passed 92 focused tests, lint/types, build and the end-to-end disposable Worker scenario. Exact release and independent restart/outage acceptance remain. Зависит S02/S03/S06. Родители W09/W10/W11.
- [PRG-S08 / #406](https://github.com/workbench-soft/workbench-soft.github.io/issues/406) — PARTIAL: #418/#486/#487/#489 provide last-room resume, save status and rejected-draft recovery. #800 adds named local projects, bounded revision history/protected migration copies, import preview/export, corruption/quota recovery and durable conflict copies when storage permits. Physical-device/native/browser lifecycle and manual accessibility acceptance remain open; evidence in [08-status](08-status.md). Зависит S01/S04; согласовать W07/W13. Родители W07/W10/W13.
- [PRG-S09 / #407](https://github.com/workbench-soft/workbench-soft.github.io/issues/407) — OPEN: recovery всех четырёх режимов, роли/ходы/таймеры/раздельные worlds/results. Зависит S01–S05/S07. Родитель W09.
- [PRG-S10 / #408](https://github.com/workbench-soft/workbench-soft.github.io/issues/408) — OPEN: fault injection, restart/deploy, 2/4/12 clients, physics equivalence, cross-device, privacy и performance. Harness можно начать сейчас; приёмка после S01–S09. Родители W01/W14/W15.

OPEN означает отсутствие подтверждённого завершённого slice в этом срезе,
а не отсутствие работы другой сессии. IN REVIEW не означает готовность.

## 3. Координация и следующий порядок

### Текущий приоритет (решение владельца проекта, 2026-12-03)

1. Завершить свободный кооператив N05, включая надёжное сохранение,
   права доступа, личный/общий прогресс, восстановление и приёмку 2/4/12 игроков.
2. Затем переключить основной фокус на движок: W03/W04 (физика и механизмы),
   W05/W06 (авторские миссии и генератор), W08 (визуализация и звук),
   с проверкой производительности и качества W01/W15.
3. N06 (специализации), N07 (ходы), N08 (соревнования) отложены до отдельного
   решения. PRG-S09 выполняется сейчас только в части N05. Не удалять
   исходные критерии и не объявлять полный scope четырёх режимов завершённым.

- Сначала завершить S01/S02/S03 contracts и интегрировать один storage/command pipeline.
  S04/S05/S06 могут готовить независимые adapters/tests по согласованному контракту.
- Затем S07: общий прогресс и выдача персонального результата; S08: recovery UX.
  S09 интегрирует все четыре режима. S10 независимо проверяет результаты.
- W03–W08/W11–W14 выполняют независимые slices параллельно, не переписывая общие
  файлы без согласования. Для W05/W06 и W12 сохранять совместимость стабильных ID.
- Перед PR указывать issue, requirement IDs, владельца зоны, зависимости,
  критерии приёмки, тесты и незакрытые пункты. После merge проверить Games deploy
  и обновить ledger. Деплой CI не заменяет реальный restart/device smoke.
- До полного release gate сохранить цели 200+ полезных вариантов, 60+ семейств,
  100+ авторских миссий, все N05–N08 и PRG01–PRG05. Не снижать требования.
