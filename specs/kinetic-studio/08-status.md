# 08 — Актуальный статус реализации

Срез 2026-12-03. Это ledger доказательств, не заявление о завершении
полного пакета. Исторический baseline в master spec сохраняется.
Изменения после этого среза добавлять с ID задачи, PR, test/deploy
evidence и незакрытыми критериями. Статусы PARTIAL, OPEN, VERIFIED;
VERIFIED относится только к указанному vertical slice.

## Подтверждённые изменения

| PR   | Задачи  | Проверенный результат                                                           |
| ---- | ------- | ------------------------------------------------------------------------------- |
| #356 | U03     | Точный ввод позиции/угла, выбор отдельной связи                                 |
| #359 | N02/U03 | Изолированное удаление детали и связи                                           |
| #363 | U02/E01 | Preact library, live search, категории, доступность, keyed controls             |
| #364 | E04/U04 | 120 с суммарного активного времени, pause исключён, reset/edit обновляют бюджет |
| #366 | U03/E01 | Preact selection и физические свойства, сохранение focus/expanded state         |
| #368 | A01/U03 | Горячие клавиши только на canvas, сохранённый opt-out                           |
| #369 | U03/N02 | Preact connection picker, сброс выбора удалённой другим игроком связи           |
| #371 | U03/N02 | Preact precise form, refresh незавершённого ввода после удалённой правки        |
| #373 | U04/E04 | Preact transport, server phase, Resume, timeout, keyboard parity                |

PR #359–#373 merged; Games и Kinetic browser quality прошли для этих
проверенных PR. Production Games deployment #373: main SHA
a1c5157b1a3285dc6b30797fd9802daedbee38c1, run 47041333404 success;
Pages run 47041333603 success. #371: Games run 47039895919 deploy success.
CI подтверждает сборку и deployment, не заменяет live smoke на реальных
устройствах. Не объявлять все критерии релиза выполненными.

Текущий открытый PR #375 (N02): per-part edit preconditions для drag,
nudge, rotation, precise pose; требует зелёного CI, merge и deploy.
Защита legacy clients, полноценный versioned protocol, command IDs,
idempotency, transaction history и права ещё не закрыты.

## Что остаётся

| Пакет | Статус  | Следующие обязательные результаты                                         |
| ----- | ------- | ------------------------------------------------------------------------- |
| W01   | PARTIAL | Timing drift, capacity, benchmark, observability, release hardening       |
| W02   | PARTIAL | Versioned domain/schema/protocol, migration, validation                   |
| W03   | PARTIAL | Механические семейства, joints, catalogue target и тесты                  |
| W04   | PARTIAL | Полная электрическая/пневматическая/field механика и тесты                |
| W05   | PARTIAL | 100 authored missions с независимой проверкой решений                     |
| W06   | PARTIAL | Generator V2, meaningful diversity, bounded validation и corpus           |
| W07   | PARTIAL | Preact remaining panels, favorites, snap, multi-select, undo, step/replay |
| W08   | PARTIAL | 3D models/LOD, visual polish, sound mixer, audio lifecycle                |
| W09   | PARTIAL | N01–N08: protocol, permissions, history, roles, turns, competition        |
| W10   | OPEN    | Versioned local projects, IndexedDB, import/export, recovery              |
| W11   | PARTIAL | Landing, tutorial, map, progression, platform parity                      |
| W12   | OPEN    | Authoring, validation, publish/fork, moderation                           |
| W13   | PARTIAL | EN/RU, manual WCAG, screen reader, real-device parity                     |
| W14   | PARTIAL | Auth/capability, abuse, fuzz, security/operations                         |
| W15   | OPEN    | Независимый полный acceptance, stress, rollback, live smoke               |

## Текущий стек и границы

Astro, TypeScript, Preact (интерактивные DOM-панели), Canvas2D,
lazy Three.js, Planck, Cloudflare Workers/Durable Objects/WebSockets.
Preact миграция не означает перенос physics, 3D renderer или server
в компоненты. Уже мигрированы library, selection/physical properties,
connection picker, precise pose и transport. Остальные панели
мигрировать малыми PR, сохраняя IDs, UX, focus и browser tests.
EditorState — один источник истины клиента; local draft/presentation
state допускается, не дублировать серверный blueprint.

Текущая сеть: до 12 участников, один общий blueprint, общая
симуляция и победа, независимая камера, курсоры, link invite,
без специальных ролей/ходов, без отдельных соревновательных worlds.
Мультиплеерные режимы N05–N08 — обязательный новый scope, не готовые
функции. Ни один исходный критерий P/M/C/U/V/A/N/S/E/Q/R не снят.

Решение о реализации: сначала N01–N04 и safety contracts, затем
N05 full cooperative UX, N06 roles, N07 turns, N08 independent
competition; остальные workstreams идут параллельно при отсутствии
конфликтов файлов. Не закрывать W09 после одного режима.
