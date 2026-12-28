# 07 — Параллельные сессии, зависимости и Definition of Done

## R01 — Правила исполнения

Все сессии используют specs/kinetic-studio.md и этот пакет. Каждая
сессия перед началом сверяет main, git diff, открытые PR и task IDs,
выбирает один пакет. Не считать отсутствие коммита доказательством
отсутствия работы другой сессии; координироваться через GitHub issue/PR
с ID задачи. Один пакет — одна понятная ветка или несколько малых
последовательных PR. Не реорганизовывать чужие файлы без необходимости.

Пример названия PR: Kinetic [M04] Rope joints and pulley constraints.
Body: scope; before/after; acceptance criteria; tests/runs; screenshots
для UI; perf baseline/delta; migrations/compatibility; remaining gaps.
Статус BLOCKED с конкретной причиной и зависимостью; не обещать
background completion. Отмечать DONE после merge + проверки deploy
для runtime изменений, а не после отправки кода в ветку.

## R02 — Пакеты работ (можно запускать независимо, где указано)

| Пакет / приоритет            | Задачи           | Владелец зоны и зависимости                                                                                                                                            |
| ---------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W01 Release hardening P0     | E01–04, Q01–03   | CI, benchmarks, telemetry, simulation scheduling; сначала baseline, не менять semantics без W02                                                                        |
| W02 Domain contracts P0      | M01–02, C04      | shared schema/types, goal/events, migration/versioning; API согласовать первым, W03–06 используют                                                                      |
| W03 Mechanical catalogue P1  | M03–04           | механические registry/joints, torque, ropes, levers; новые отдельные modules, зависит W02 contracts                                                                    |
| W04 Electrical & fields P1   | M05–06           | sensors, circuits, timer, magnetic/air/actuators; отдельные modules; W02 contracts, координация port API с W03                                                         |
| W05 Curated campaign P0      | C01–02, C05      | данные глав, reference solutions, tests; начать с текущих механизмов, новые главы после W03/W04                                                                        |
| W06 Generator V2 P1          | C03–04           | generator/validation/corpus, versioned seeds; W02, stable fragment APIs W03–05                                                                                         |
| W07 Editor UX P0             | U01–04, P03      | panels, input, selection, snapping, inspector, undo UI; contracts W02, authoritative operations W09                                                                    |
| W08 Art & audio P1           | V01–03           | assets/renderer/materials/sound; можно начать сразу на current catalogue, registry mapping W03/W04                                                                     |
| W09 Collaboration P0         | N01–08           | room/protocol/permissions/transactions, modes; coordinate W02; W07 consumes API                                                                                        |
| W10 Storage & projects P0    | S01, P03/P05     | schemas/migrations, local projects, export, recovery; W02/W09 contract                                                                                                 |
| W11 Product flow P0          | P01–02, C05, P07 | landing/tutorial/campaign map/results/platform integration; W05 data, W07 UI, W10 progress                                                                             |
| W12 Custom levels P1         | P04, C04, S02    | authoring/publish/version validation, private sharing; W02/W05/W09/W10                                                                                                 |
| W13 Accessibility/i18n P0    | A01, U01–04      | accessibility audit, localization, responsive/manual testing; parallel audits, patches coordinate W07/W11                                                              |
| W14 Security & operations P0 | S02, Q02–03      | threat model, abuse/fuzz, quotas, release/runbook, no secrets; W09/W10 interfaces                                                                                      |
| W15 Release verification P0  | all              | independent acceptance, devices, soak, rollback, deployment evidence; after feature gates                                                                              |
| W16 Spatial 3D P1            | S3D01–08         | `space`, z/quaternion, Rapier adapter, colliders, 3D editor, protocol; W02 schema, W07 editor, W08 models                                                              |
| W17 Walled challenges P1     | CH01–07          | terrain/zones/sockets/hole goal, placement checks, chapter; W05 data; CH05 after W16 S3D04                                                                             |
| W18 Genre parity P1          | G01–14           | fire/explosives, launchers, impact, pipes/containers, pivots, animals, belt runners, appliances, air, light, toys, world settings, resizable parts, goals; W03/W04/W08 |

Не начинать W06 с переписывания legacy generator. Не начинать W08
с массового импорта тяжёлых ассетов. Не реализовывать W09 через
клиентскую победу. Не считать W05 завершённым только по счётчику
сгенерированных вариантов.

### Shared files и конфликтная политика

- machine.ts, machine-level-types.ts, schema и protocol: W02/W09
  согласуют совместимый change; остальные добавляют модули и тесты.
- machine-catalog.ts и registry integration: W03/W04/W08 добавляют
  отдельные subcatalog/asset manifest; один интегратор меняет barrel
  после согласования IDs.
- machine-physics.ts и machine-physics-bodies.ts: W02 назначает
  extension interface, W03/W04 добавляют отдельные adapters.
- machine-authored.ts: W05 координирует append-only ID ranges;
  не вставлять новые уровни в середину и не менять отрицательные ID.
- machine-levels.ts и campaign-ui.ts: W05/W06 согласуют namespaces
  и bounds, отдельный versioned generator. W11 отвечает за map.
- editor.ts, state.ts, Inspector/Workbench/PartsLibrary: W07
  composition owner; W08 renderer/sound, W13 accessibility через
  малые PR и contracts, не делать параллельный wholesale rewrite.
- worker/machine-room.ts, machine-simulation.ts, protocol.ts:
  W09/W01 согласуют lifecycle; W10 storage adapter, W14 validation.
- Никаких изменений приложений Paint/других repos ради косметических
  исправлений общего CI в этом пакете; отдельный owner/PR.

## R03 — Рекомендуемый порядок релиза

Этап A — стабилизация P0. Зафиксировать актуальный baseline, закрыть
проверки release, versioned schemas, authority, data recovery,
manual/automated accessibility, критические editor flows. Запустить
W01/W02/W07/W09/W10/W13/W14 с согласованными интерфейсами. W05 и W08
могут параллельно добавлять контент в независимые файлы.

Этап B — глубина игры. W03/W04 расширяют реальные механики и тесты;
W05 доводит 100 curated, W08 завершает базовую визуальную систему.
W11 делает chapter map, tutorial и полноценный игровой цикл.

Этап C — расширяемость. W06 делает generator V2 с validation,
W12 — собственные миссии/обмен, W10 — устойчивый progress/recovery.
Добавить полный catalogue target, localized descriptions, audio.

Этап D — независимая проверка production. W15 собирает evidence
по всему checklist, реальные устройства, 12-player stress, security,
crash recovery, build/deploy/rollback. Недостающие критерии возвращают
задачи соответствующим owners, а не скрываются за формальным Done.

W09: сначала N01–N04 (authority, rights, recovery, conflict safety),
затем N05 (полная кооперация), N06 (специализации), N07 (ходы),
N08 (соревнование). Все четыре режима входят в целевой release gate;
параллельные W03–W08/W10–W14 сохраняют прежний scope.

## R04 — Глобальные критерии готовности (release gate)

- [x] P01–P06: весь основной игровой цикл, sandbox, share, tutorial,
      progression, custom levels; пользователь не попадает
      в тупик и не теряет чертёж.
      Тест P01 с новым игроком снят владельцем 2026-12-25.
      Первая миссия пройдена касаниями на Pixel 11 Pro XL 2026-12-25.
      Трофеи приняты как достижения P05 ([#2820](https://github.com/workbench-soft/workbench-soft.github.io/pull/2820)).
      Кампания, проекты, личные миссии и четыре режима проверены
      в рабочей версии ([W02, W05, W09, W12](08-status.md#что-остаётся)).
- [ ] P07: parity и продуктовая интеграция.
      **WBS-55, Android 2026-12-27:** добавлены обработка ссылок, вход через
      нативный запрос и повторное подключение WebSocket. Ключ из Android Keystore
      защищает данные участника каждой комнаты. Изменения не проверены на устройстве.
      Осталось проверить запуск подписанной сборки, вход по приглашению, возврат
      после перезапуска, смену комнат и отзыв доступа. Ниже история изменений.
      **WBS-55, исходящие приглашения:** приложение подставляет адрес сайта Games,
      браузер сохраняет свой домен. Параметры редактора в ссылку не попадают.
      Вход по ссылке в приложении пока не работает.
      **WBS-55, 2026-12-27:** обработчик принимает ссылки при запуске и во время
      работы, проверяет адрес и оставляет приглашение во фрагменте. Тесты имитируют
      события Capacitor. До авторизации в приложении ссылки открывает браузер.
      **WBS-55, Worker 2026-12-27:** добавлена проверка участника Android при
      входе и подключении WebSocket. Остались защищённое хранение, подключение
      клиента, регистрация ссылок и приёмка на телефоне.
      **Разбор 2026-12-26 (WBS-55), код не выпущен:** ссылка пока открывает
      рабочую комнату в браузере. - Одного адреса в `AndroidManifest.xml` мало. Приложение живёт
      на `https://localhost`, а `membershipOrigin` пускает в комнату
      только адрес сайта. - Страница сайта внутри приложения через `allowNavigation` не подходит.
      Capacitor 8.6 даёт мост только своему адресу, поэтому `isNative()`
      там ложно: видна реклама AdSense, вторая ссылка не открывается. - Нужен вход в комнату из приложения: токен участника в защищённом
      хранилище, его проверка в Worker для `/membership` и WebSocket,
      затем адрес `/games/kinetic/` в `AndroidManifest.xml`
      и `room-links.ts`. Приёмка на телефоне.
- [x] M01–M06: >=200 полезных вариантов и >=60 behavior families,
      physical effect, 2D/3D representation, validation, tests, docs;
      нет декоративного механизма, выдаваемого за функциональный.
      **Проверено 2026-12-24:** 307 деталей, 142 семейства
      ([аудит](catalogue-audit.md)). В 3D работают 247 видов, причины для
      остальных записаны в [разделе 14](14-spatial-3d.md).
- [x] C01–C05: >=100 authored missions, каждая с уникальной идеей
      или meaningful combination; V2 generator, bounded validation,
      stable seeds, regression corpus, legacy compatibility.
      159 миссий в кампании. Плейтесты C02 сняты владельцем 2026-12-25.
      Генератор V2 проверен: W05 и W06 VERIFIED, #383 и #384 закрыты.
- [x] CH07: генератор V3 со стенами и нишами ([раздел 15](15-walled-challenges.md)).
      324 доски, каждая решена тестом. В рабочей версии с `5585fbb7`
      ([#2959](https://github.com/workbench-soft/workbench-soft.github.io/pull/2959), [Games](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51897332291), [браузеры](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51897332340)).
- [x] U01–U04/V01–V03: polished UI, precise editing, keyboard/touch,
      complete visual/audio feedback, reduced motion, low-quality fallback.
      Касания и 240 деталей проверены на Pixel 11 Pro XL 2026-12-25.
      Сравнение графики и прослушивание звука людьми сняты владельцем.
      Каждый режим игры проверен клавиатурой, axe и на двух размерах телефона
      ([#2769](https://github.com/workbench-soft/workbench-soft.github.io/pull/2769)).
- [x] U01–U04/V01–V03-VERIFY: клавиатура на лежащем телефоне и два пальца в 3D
      пройдены на Pixel 11 Pro XL 2026-12-26 ([замеры](../../apps/games/docs/kinetic-w04-device-acceptance.md#result-record)).
      iPhone снят владельцем 2026-12-26.
- [x] A01: автоматизированные проверки и ручной WCAG checklist,
      screen reader/keyboard/contrast/reflow; критические flows доступны.
      Масштаб 100, 200 и 400%, контраст, forced colors и работа
      с клавиатуры пройдены 2026-12-24 на рабочей версии `f8cb3bd9`
      ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51621584982)).
      Вычитка переводов носителями снята владельцем 2026-12-25.
      NVDA на Windows пройден 2026-12-25 на рабочем сайте (`07dae741`):
      первая миссия от меню до победы без указателя, каждое имя, роль, поле
      и итог озвучены ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51798050691)).
      Проверку повторяет `kinetic-screen-reader.yml`.
- [x] A01-VERIFY, компьютер: NVDA на Windows и VoiceOver на macOS озвучивают
      первую миссию до победы ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51844857128)),
      провод между двумя деталями и глубину детали в 3D ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51862771720)).
      В 3D VoiceOver читает поле и введённое число, но не строку с итогом.
- [x] A01-VERIFY, телефон: с TalkBack на Pixel 11 Pro XL деталь выбрана, поставлена,
      повёрнута и запущена, рамка TalkBack стоит на нужной кнопке ([замеры](../../apps/games/docs/kinetic-w04-device-acceptance.md#result-record)).
      Речь TalkBack не записывалась, миссия до победы не доведена.
      VoiceOver на iPhone снят владельцем 2026-12-26, проверка не проводилась.
- [x] N01–N08/S01–S02: authority, rights, recovery, idempotency,
      undo/history, all four multiplayer modes, storage migrations,
      import/export, abuse protection.
      Правила четырёх режимов проверены на локальном Worker. В рабочих
      комнатах 2, 4 и 12 игроков переподключаются во время прогона, пауза
      сохраняется ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51611537271), `06878dff`).
      Полные партии 2, 4 и 12 браузеров прошли в каждом режиме на локальном
      Worker с его перезапуском ([запись](09-multiplayer-modes.md)).
      Партии с людьми сняты владельцем 2026-12-25.
      Все четыре режима и личная миссия пройдены в рабочей версии `acb7ced4`
      тремя браузерами ([прогон](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51783095240)).
- [ ] N01–N08/S01–S02-VERIFY: откат и журналы в рабочей версии (S02, нужен
      доступ к Cloudflare). Две уязвимости high в `domutils` из зависимостей
      разработки ждут новой версии `@astrojs/preact`; к игрокам этот код
      не попадает.
- [x] PRG01–PRG05: durable room/profile state, command receipts, reconnect,
      physics checkpoints, eligible participant credit, recovery UX and
      independent restart/fault/load acceptance for all four modes.
      Повторное открытие пустой комнаты и пауза проверены в рабочей версии
      2026-12-24. Десять минут локальной нагрузки прошли без ошибок
      ([результат](12-operations.md)). Настоящий локальный Worker дважды
      аварийно остановлен с 2, 4 и 12 игроками: правки целы, прогон
      откатился на 2 с из допустимых 5 ([#2760](https://github.com/workbench-soft/workbench-soft.github.io/pull/2760)).
      Сохранение раз в 30 секунд после получаса прогонов в день владелец
      принял 2026-12-25.
      **WBS-65, 2026-12-27:** после ошибки IndexedDB следующее подключение
      редактора или владельца заново открывает очередь правок или команд прогона.
      Восстанавливаются только сохранённые команды этой комнаты и участника.
      Одновременные попытки используют одно чтение. Приёмка на устройстве открыта.
      **WBS-65, 2026-12-29:** при запуске Android открывается последняя активная
      мастерская, явная ссылка имеет приоритет. При переносе комнаты сообщения
      старого соединения отбрасываются. Изменение роли или исчерпание лимита
      кадров требует нового подключения. Проверки на устройстве и в рабочей
      среде не проводились.
      **WBS-65, 2026-12-29:** событие room_write измеряет длительность записи
      и число участников. [Методика](12-operations.md#room-write-latency-wbs-65)
      описывает выборку для 12 участников. Замеры на рабочей версии ещё не сняты.
      **WBS-65, отчёт 2026-12-29:** [локальная сводка](12-operations.md#summarize-a-twelve-participant-export)
      считает медиану и p95 по выгрузке событий для 12 участников. Данные с рабочей версии не собирались.
- [ ] PRG01–PRG05-VERIFY: нагрузка и перенос комнаты во время прогона
      в рабочей версии, время записи и память Worker при 12 игроках,
      возврат после перезагрузки телефона, диктор.
- [x] E01–E04: maintainable architecture, <=100-line target,
      measured performance budgets, no unbounded loops/resources,
      reference device/network reports.
      Pixel 11 Pro XL: 59–60 FPS на 240 деталях, меню готово за 1,2 с на 4G.
      Лимит строк держит `apps/games/src/kinetic/architecture.test.ts`.
- [x] E01–E04-VERIFY: мастерская без кэша на 4G готова за 2,0 с при лимите 2,5 с.
      Два шага физики вместе с обновлением страницы на 240 деталях: p95 10,4 мс
      в 2D и 5,7 мс в 3D, в среднем 5,2 и 2,9 мс на шаг при лимитах 8 и 4 мс ([замеры](../../apps/games/docs/kinetic-w04-device-acceptance.md#result-record)).
      Слабый Android и iPhone сняты владельцем 2026-12-26, замеров нет.
- [ ] Q01–Q03: all required checks green, integration/browser/security/
      stress tests, observability and rollback runbook, production
      deployment and smoke with exact release SHA.
      Локальная репетиция отката пройдена 2026-12-24. Проверки, публикация
      и сценарии рабочей версии прошли на `0fcef9fd` 2026-12-25
      ([запись](mobile-ux-follow-up.md#kux10--приёмка-выпуска-0fcef9fd)).
      Ветки критических правил измеряются каждую ночь, порог 90% на группу
      ([замер](06-engineering.md)).
      **Осталось:** оповещения об ошибках игроков, dashboard и срок хранения журналов,
      откат в рабочей версии. Для журналов и отката нужен доступ к аккаунту
      Cloudflare.
- [ ] No open P0/P1 blocking issue. P2 features explicitly documented
      as post-release, not misrepresented as finished.
      **Осталось:** открыты приёмочные P0/P1 из пунктов выше.
- [x] All user-facing changes documented in apps/games/docs and
      release notes, and status of each package updated with evidence.
      **Проверено 2026-12-24:** таблица «Что остаётся» в
      [статусе](08-status.md) обновлена.

## R05 — Definition of Done для каждой функции

1. Согласован scope и критерии, зафиксированы baseline/открытые PR.
2. Реализован полный vertical slice: domain → server → UI → feedback
   → persistence/compatibility → accessibility → docs.
3. Negative cases, reset/reconnect и ошибки корректны; нельзя
   обойти ограничения через поддельный client message.
4. Unit/integration/browser tests подтверждают конкретное поведение;
   для UI — screenshots/ручная проверка, для physics — численные
   или reference replay assertions.
5. Измерены performance risks; small modules, lint/types/architecture.
6. PR с evidence, актуальный main, обязательный CI green, merge.
7. Runtime release подтверждён на production или явно помечен
   awaiting deploy; не заявлять публикацию без фактического результата.

## R06 — Первые конкретные действия каждой сессии

Read master spec and package file. Inspect main and existing open PRs
for your IDs. Identify gaps by code/test evidence, not previous prose.
Choose a vertical slice small enough to finish and merge safely.
Create a scoped branch and PR; include task IDs and measurable AC.
Do not ask the owner to repeat details already in this spec. If a
decision is genuinely product-critical (e.g. true 3D physics, payment,
public chat), record an ADR and request only that decision; proceed
with unaffected tasks. Do not stop at planning or leave placeholder
buttons. Report actual tests, merge and deploy; call out blockers.

## R07 — Текущая таблица статусов

Актуальный ledger: [08-status.md](08-status.md). Исторический baseline
после #350 сохранён в master spec. Не закрывать пакет только по одному
PR; интегратор сверяет тесты, merge, deployment и все критерии приёмки.
Десять recovery slices PRG-S01–S10 (#399–#408) и их зависимости —
[11-task-register.md](11-task-register.md); не дублировать реализацию
в родительских W02/W09/W10 и смежных workstreams.
