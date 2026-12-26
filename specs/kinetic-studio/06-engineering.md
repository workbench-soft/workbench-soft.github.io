# 06 — Архитектура, performance, тестирование и production

## E01 — Архитектурные границы (P0)

Сохранить Astro/TypeScript, Canvas2D + lazy Three.js, Planck.js,
Cloudflare Worker/DO. Интерактивные DOM-панели последовательно
мигрировать на существующий Preact, без второго конкурирующего
store для одного редактора. Astro — оболочка, EditorState — клиентская
модель, сервер — authority; Canvas/Three/Planck вне компонентов.

- src/shared: pure domain contracts, catalog, level schema, physics,
  circuit/transmission rules, objective evaluator, validation,
  deterministic generator. Не импортирует DOM или Worker runtime.
- worker: authority, room lifecycle, persistence, permissions, protocol,
  simulation scheduling, frame compression, observability.
- src/kinetic: controller, state/selectors, input, camera, 2D/3D adapters,
  overlays, sound, UI integration. Rendering не меняет domain state.
- src/components/kinetic, src/styles/kinetic: semantic UI, design tokens,
  responsive styles, i18n. Не помещать физику в Astro.
- data/levels/assets: versioned data and models, separate solution fixtures;
  generator validation and authoring tools в scripts/ или shared.
- Использовать чистые функции и explicit contracts; разделять immutable
  blueprint, live simulation, presentation/interpolation, local settings.
  Single source of truth, avoid broad mutable global state.

## E02 — Maintainability (P0)

- Предпочтительно <=100 строк на исходный файл, текущий architecture
  test сохраняется и расширяется на новые каталоги, controllers,
  scripts и styles. Не обходить лимит минификацией, бесполезными
  re-export файлами или удалением тестов; крупные data/generated
  assets и документация — явные обоснованные исключения.
- Strict TypeScript, finite validation boundary, discriminated unions,
  no unchecked casts/any в domain path без причины; exhaustiveness
  для kind/action/goal, typed units где полезно.
- Одна ответственность, функции с небольшим числом параметров,
  dependency injection на clock/storage/network/physics adapters,
  deterministic pure tests. Избегать циклических импортов между
  catalog/level/inventory/rules; вынести contracts при необходимости.
- Lint/format через Oxc, lockfile, reproducible build, architecture
  tests, docs и changelog для каждой пользовательской функции.
- Выбор библиотек: Planck для joints/contacts, Three для geometry/
  instancing/glTF, Vitest/Playwright/axe-core для проверок, Web Audio
  для sound. Рассмотреть Zod/Valibot для runtime schemas, idb/Dexie
  для IndexedDB, TanStack Virtual для большой библиотеки, floating-ui
  для сложных popover. Только если реально сокращают custom code,
  улучшают correctness и вписываются в bundle/license; ADR с
  alternatives, compatibility, size. Версии сверять при реализации.
- Не переписывать рабочие модули ради смены фреймворка. Не дублировать
  Planck solver, Three math, browser storage primitives без причины.
- Новый код сначала покрыть unit/integration, затем user flows,
  дополнить ADR для protocol/physics/versioning decisions.

## E03 — Performance budgets (P0)

Это целевые бюджеты, не текущие результаты. Прежде чем оптимизировать,
снять baseline на production build и зафиксировать устройство,
браузер, viewport, build SHA, scene seed, network profile, median/p95.
Тестировать отдельно CPU server, client CPU/GPU, memory и traffic.

| Метрика           | Цель релиза                                                                |
| ----------------- | -------------------------------------------------------------------------- |
| Physics           | fixed 60 ticks/s, p95 tick <=8 ms при целевой сцене на измеряемом runtime  |
| Network           | frame 15 Hz baseline, адаптация без изменения физического dt               |
| Desktop rendering | 60 FPS target, p95 frame <=16.7 ms на reference desktop                    |
| Mobile rendering  | устойчивые >=30 FPS на reference low-end, 60 FPS на подходящих устройствах |
| Input             | visual response p95 <=50 ms, INP <=200 ms на целевой нагрузке              |
| Startup           | initial usable 2D <=2.5 s на mid-range mobile/4G; 3D lazy                  |
| Idle              | нет постоянного RAF, активной физики или аудио в пустой комнате            |
| Network traffic   | целевой <=64 KiB/s на клиента при 240 деталях; измерить p95                |
| Memory            | нет monotonic growth после 100 open/run/reset cycles; release GPU/audio    |
| Layout            | CLS <=0.1, LCP <=2.5 s landing при целевых условиях                        |

Набор сцен: пустая, 30, 100, 240 деталей; тяжёлая с несколькими
joints/fields/logic chains; 1/4/12 peers. Нагрузку оценивать не только
по числу parts: composite bodies, constraints, fields, contacts,
active signals и solver iterations. Верхние границы стоимости
утвердить после профилирования. При перегрузке stop/slow diagnostic
вместо пропуска физических условий победы.

- 2D: cached static grid/background, invalidation-driven drawing,
  avoid per-frame gradients/allocations при доказанной стоимости,
  visible culling/dirty regions по профилю.
- 3D: lazy per-kind meshes, instanced transforms, material reuse,
  LOD, pixel budget, adaptive resolution, dispose on context loss,
  avoid uploads of unchanged/empty batches. Не включать 3D bundle
  в critical path. Сцена 2D остаётся доступна при WebGL failure.
- Physics: cache world by run, broadphase Planck; локальные spatial
  queries для полей вместо O(fields*all) при большой сцене, reuse
  indices, no-op when no feature, bounded contact history. Precompute
  circuit order and adjacency once per edit; no repeated graph rebuild
  every tick. Не выносить серверную authority в client worker.
- Network: send transforms only for changed dynamic/rotating objects;
  quantization, delta/sequence/runId, bounded backpressure, coalesce
  presence and nonessential frames. Binary protocol только по
  измеренному выигрышу и с backward-compatible rollout.
- DOM: batched/selective updates, no full rebuild of catalogue/inspector
  on frame; virtualize/search large lists; avoid layout thrashing.
- Assets: optimized GLB/textures/audio, compression, immutable cache,
  preload only essential, async decoding, budget and fallback.

Приёмка: сохранить benchmark reports и traces, сравнить с baseline;
не регрессировать >10% p95 без обоснования. Browser smoke не заменяет
реальные профили. Reference devices: обычный desktop, слабый Android,
mid-range Android, iPhone; конкретные модели указать после прогона.
При отсутствии устройства явно отметить unverified, не выдавать
эмуляцию за реальные измерения.

## E04 — Надёжная симуляция в production (P0)

Сервер и локальная симуляция используют общий интервал 33 ms (около
30 Hz), отделяя планирование fixed ticks от обновления кадров на 15 Hz. При 2× это оставляет запас для задержек
таймера без увеличения лимита восьми шагов за callback. Порог длительной
перегрузки сохраняет номинальное время около одной секунды (30 callbacks).
Проверка parity сравнивает точный последний tick, elapsed time, состояние
физики и сохранённый checkpoint при одинаковом расписании.
Проверить drift, CPU budget и поведение under load; bounded catch-up
с диагностикой, а не произвольное изменение timestep. Pause/resume
не сбрасывает elapsed time молча. При 120-second cap показать timeout.
При долгом run не истощать Free-tier Worker/Durable Objects CPU.
Определить реалистичный concurrent rooms capacity, стоимость одного
активного часа, backpressure и cleanup. Не утверждать «бесплатно
неограниченно» без актуальной проверки Cloudflare quotas.

Разделить versioned simulation state (run/tick/phase, blueprint rev)
и transient Planck world. Явная политика restart: воспроизводимый
replay/checkpoint или понятный reset к сохранённой сцене.
Сохранение won/progress атомарно с level/version. Crash/restart
не должен отметить победу на другом уровне.

## Q01 — Test matrix (P0)

| Слой          | Минимальные проверки                                                                                                                      |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Unit          | every mechanism, materials, joints, signal truth/edge tables, budgets, geometry/ports, goals, schema, migrations, undo/inverse            |
| Physics       | all curated reference solutions, negative/bypass tests, generated seed corpus, deterministic replay, precision/tolerance, 240-part stress |
| Integration   | server authority, persistence, races, reconnect, roles, idempotency, stale revision, timeout, cleanup, hibernation                        |
| Browser       | full tutorial, build/run/reset, wires/gears, victory, save/import/export, custom mission, 2–12 clients, touch/keyboard, 2D/3D, audio      |
| Accessibility | axe WCAG 2.2 AA where supported; keyboard and real screen reader/manual checklist                                                         |
| Visual        | screenshots on representative sizes/themes, 3D/2D assets, mobile drawers, reduced motion; stable snapshots                                |
| Performance   | startup, p95 frame/tick, latency, bandwidth, heap/GPU lifecycle, long soak and reconnect storm                                            |
| Security      | forged messages, invalid schemas, oversized inputs, abuse/rate limits, rights, XSS, secret scan                                           |
| Platform      | Chromium, Firefox, WebKit; Android/iOS real devices, deep links, suspend/resume, WebGL fallback                                           |

Каждый новый kind имеет test fixture с ожидаемым физическим эффектом,
а не просто existence test. Каждая authored mission решается reference
solution, не выигрывает пустой, проверяет отсутствие обязательных
частей/связей и обходы. Test failures дают seed/revision/trace.
Generated corpus: PR stratified smoke + nightly extended fuzz.
Coverage: целевой >=90% branch coverage критических pure domain
rules (permissions, budgets, goals, schema, signal logic); не гнаться
за бессмысленным 100% UI coverage. Review uncovered paths.

Измерение: `mise run rules-coverage` в `apps/games`, каждую ночь
`kinetic-rules-coverage.yml`. Список правил лежит в
`scripts/kinetic-critical-rules.ts`, и порог 90% действует на каждую группу
отдельно, поэтому хорошо проверенная группа не скрывает слабую.

| Группа, 2026-12-26          | Было  | Стало |
| --------------------------- | ----- | ----- |
| Права                       | 85,9% | 96,8% |
| Бюджеты                     | 87,7% | 95,4% |
| Цели                        | 92,2% | 92,2% |
| Схемы, миграции, валидаторы | 90,7% | 90,7% |
| Логика сигналов             | 96,3% | 96,3% |

Это ветки кода, которые тест хотя бы раз прошёл, а не доля верных правил.

## Q02 — CI и релиз (P0)

- Каждый PR запускает formatter/lint, TypeScript, Vitest, architecture
  test, production build, browser quality; новые функции добавляют
  targeted tests. Не отключать строгие правила ради мержа.
- Отдельные workflows Games и Pages/других приложений. При
  unrelated failure идентифицировать owner и отдельный PR, не
  переписывать Paint в игровой сессии. Если общий required check
  красный, не считать production release complete. Допустимость
  независимого Games release подтверждает политика репозитория,
  а не самовольный bypass protection.
- Staging/preview smoke, main merge после обязательных checks,
  production deploy через существующий Games workflow; подтвердить
  deployed SHA, HTTP, WebSocket room, play/reset, assets и logs.
- Rollback: предыдущий рабочий release, совместимость protocol и
  storage; при schema migration backup и reversible plan. Не
  удалять старые fixtures/levels. Canary/feature flags для risky
  features, off-switch server-side, не обещать отключённое как готовое.
- Mobile release: signed builds, track smoke, store metadata,
  privacy/permissions, crash reports, release notes; не публиковать
  неподтверждённые платформы. Проверить текущие workflows и доступы.

## Q03 — Observability и поддержка (P0)

Структурированные события без личных данных/токенов: room start/end,
join/reconnect/reject codes, run start/end/timeout, tick p95, frame bytes,
active sockets/rooms, save failures, generation retry/fallback,
client errors, WebGL loss, build/version. Correlation ID, sampling,
bounded logs, retention, alert thresholds и dashboard. Ошибки видимы
пользователю; Copy diagnostics без private blueprint по умолчанию.

Предлагаемые release SLO после baseline: >=99.5% successful joins
и saves среди валидных запросов, >=99.9% crash-free sessions,
no data loss in tested recovery scenarios. Нельзя объявлять SLA
выполненным без наблюдений. Runbook: incident, reproduction seed,
rollback, disable feature, status communication. Документировать
известные ограничения и ownership.

### W01/E04 — negotiated frame backpressure

New clients request `frameAck=1` and use cumulative acknowledgements every four processed frame messages only after the server advertises support. The per-socket attachment persists sent and acknowledged counts across hibernation. Invalid, future and duplicate counts do not advance credit; viewer acknowledgements do not consume edit quota. No more than 30 unacknowledged frame messages may be sent to an opted-in peer; exhaustion closes only that socket with code 1013, and normal reconnect starts with a full snapshot. Legacy clients and non-frame traffic are unchanged and are not covered by this bound. The browser load smoke covers negotiated and legacy sockets, a stalled peer, continued healthy frames and reconnect. Actual slow-network overhead and production acceptance remain to be measured.
