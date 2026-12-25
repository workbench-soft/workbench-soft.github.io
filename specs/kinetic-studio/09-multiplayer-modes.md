# 09 — Игровые режимы мультиплеера (N05–N08)

Все четыре режима обязательны для целевого продукта (P1), не P2.
N01–N04 остаются обязательной основой P0: авторитетность, конфликтная
политика, reconnect, права, recovery. Не выпускать конкурентный режим
до серверной проверки результатов и защиты от вмешательства соперников.

## Общие правила

При создании комнаты выбрать режим и миссию/песочницу; показать краткое
объяснение, число участников, параметры доступа и правила. Перед стартом
lobby с именами, ролями, готовностью, приглашением и выходом. Начальный
режим — свободная кооперация; solo работает без ожидания других игроков.
Host может менять режим до старта или после завершения через явный новый
раунд; не переносить несовместимые результаты и не уничтожать чертёж
без предупреждения/сохранения. У всех своя камера, UI и preferences.
Owner/editor/viewer — права доступа, специализация — игровая роль:
не смешивать эти понятия. Host не получает обход физики/целей.

Сервер хранит mode, roundId, phase, levelId/version/seed, roster,
policy, roles/turn state, immutable starting blueprint, revisions,
result. Команды валидируются на основании authenticated participant,
role, mode, round, phase, preconditions и inventory. Не доверять
client-supplied owner, role, elapsed time, win или score. Версионная
миграция: существующие комнаты остаются свободной кооперацией.
При отключении игрока видны статус и срок восстановления; зрители
не меняют игру. Все режимы доступны с клавиатуры, touch, screen reader;
имя, роль, статус и активный ход различимы не только по цвету.

## N05 — Свободная кооперация (P1, базовый UX P0)

2–12 участников строят общий механизм без очереди ходов; общий запас
деталей, единый blueprint и серверная симуляция. Все editor могут
параллельно изменять разные детали; owner задаёт права запуска,
смены миссии и сброса. Временная lease/индикация редактируемого объекта
не блокирует всю сцену; конфликт не затирает свежую правку. Undo/redo
только своего действия с проверкой preconditions. Совместная победа,
сохранение общего проекта и возможность fork.

Приёмка: одновременно поставить две разные детали, редактировать
разные части, исчерпать последний слот, столкнуться при правке одной
детали, выполнить Run/Pause/Resume/Reset и решить задачу вместе.
Поздний join и reconnect получают одинаковое состояние и результат.
Пройти сценарии для 2, 4, 12 участников, включая viewer.

## N06 — Кооперация по специализациям (P1)

Предустановленные роли: механик (конструкции и механические детали),
электрик (датчики, логика, электрические компоненты, сигнальные связи),
оператор (запуск, пауза, сброс симуляции, диагностика). Общий механизм
и общая победа. Разрешённые действия и kind/port классифицировать
явно в shared registry, не по отображаемой строке или CSS. Механик
создаёт механические связи; электрик — электрические. Если механизм
имеет смешанное назначение, разрешения определяет registry.
Управление не должно блокировать миссию из-за отсутствующей роли:
solo и малые команды могут совмещать специализации, host назначает
или перераспределяет роли с согласованным server-side переходом.
Никакой случайной эскалации viewer в editor. Видны роли, объяснение
недоступных инструментов и запрос на передачу роли. Не отключать
инспекцию, камеру, просмотр диагностики для остальных игроков.

Приёмка: три клиента с разными ролями собирают электромеханическую
цепь; попытка выполнить чужую операцию через raw WebSocket отклоняется.
Два клиента могут совмещать роли, отсутствующую роль можно передать,
reconnect восстанавливает назначение; общая победа только по физике.

## N07 — Поочерёдная кооперация (P1)

Общий механизм, общий inventory, упорядоченный roster. Один ход —
одна принятая транзакция строительства: place/move/rotate/link/delete
или явно поддержанная атомарная групповая операция. Можно пропустить
ход. Выбор детали, preview, pan/zoom, просмотр целей не расходуют ход.
Rejected/duplicate command не расходует ход; run/test управляется
отдельной host policy и не меняет очередь случайно. Передача хода
и commit атомарны; server проверяет active participant и turnId.
Настройка timer: без ограничения по умолчанию, опциональный лимит;
при expiry передать ход без изменения проекта. Disconnected player
получает grace period, затем пропуск; reconnect не дублирует место.
Видны очередь, текущий игрок, оставшееся время (если включено),
причина disabled и следующий ход. Undo/redo считаются действиями
по правилам истории и не возвращают очередь задним числом.

Приёмка: 2/3/4 игрока по очереди выполняют действия; одновременные
команды, replay старого turnId, отказ по бюджету, pass, disconnect,
timer expiry не создают двойного хода. Все клиенты показывают одну
очередь и один blueprint. Одиночная игра не зависает.

## N08 — Соревнование (P1)

Приватная комната соревнования 2–12 участников, одинаковая неизменяемая
миссия, версия, seed, inventory, условия цели и стартовый blueprint.
У каждого независимый чертёж, revision, Planck world, runId, попытки,
результат. Нельзя редактировать или сбрасывать механизм соперника.
Версионная правка собственного мира проверяет expectedRev и fingerprint;
атомарно сохраняются чертёж, новая ревизия и ограниченный журнал из 32
подтверждений. Точный повтор возвращает исходную ревизию, изменённый ID
отклоняется, устаревшая правка получает conflict и свежий snapshot. Старый
журнал только из ID не доказывает точное подтверждение и требует resync.
После фиксации результата общая ревизия становится выше каждой ревизии
завершённого раунда. Если процесс прерван между записями, следующая команда
восстанавливает общую ревизию до нового раунда и публикует общий snapshot;
повторное восстановление не создаёт лишних записей.
Lobby ready/start даёт согласованный раунд; late join — зритель до
следующего раунда. Показывать прогресс/результаты соперников без
раскрытия их чертежа до завершения или добровольного share. Серверная
оценка: валидная победа прежде всего, затем меньше использованных
деталей, меньше физических ticks успешной попытки; равные результаты
делят место. Число попыток/время строительства — отдельная статистика,
не обязательный штраф. Если нужен timed challenge, явная настройка
до старта и одинаковые условия для всех; не штрафовать latency.
Раунд завершается когда все закончили/сдались или истёк согласованный
лимит. Rematch с тем же seed или новая миссия по выбору комнаты.
Не считать client-side score, scripted win или разные уровни честным
соревнованием. Ограничить число активных worlds, профилировать CPU,
memory и bandwidth; не запускать 12 тяжёлых симуляций без budget.

Приёмка: два разных решения одного уровня; одинаковый результат при
одинаковом blueprint; неверный результат не выигрывает; попытки
вмешательства, forged score, дубликаты, disconnect/rejoin, timeout и
rematch проверяются сервером. Проверить 2/4/12 участников и нагрузку.
Результаты, политика равенства, доступность и share проверены на web
и mobile; публичный глобальный leaderboard не обязателен для P1.

## Changes

### 2026-12-10 N06, N07, N08 and PRG-S09 implementation (#387, #407)

- **Why** the owner lifted the deferral of N06–N08; W09 and PRG-S09 need
  every mode, with recovery, before W09 can close.
- **Extension point** `worker/machine-room-dispatch.ts` runs before the N01–N05
  command pipeline. It handles mode commands, authorizes shared-room commands
  for the active mode and routes competitor edits to their own world. Free
  cooperation passes through unchanged, so N05 work stays independent.
- **State** one record under `kinetic-mode-v1`: mode, roundId, phase, level,
  seed, host, players, roles, turn, competition, results. A missing or
  unreadable record recovers as free cooperation. Each mode change writes one
  key; each competitor world writes one key per accepted edit, inside
  `specs/kinetic-room-quota.md`.
- **Rules** pure modules in `src/shared/machine-mode-*.ts`:
  - **N06** `machine-mode-registry.ts` maps each part kind and link type to
    mechanic or electrician from catalogue signal data. A command is dry-run
    on a copy of the design and needs every specialty its difference touches.
    Run, pause, reset and switches need operator. Solo and two-player teams
    combine specialties; an uncovered specialty can be claimed; the host sets
    roles; players request a role.
  - **N07** a fixed order; a committed design difference ends the turn
    (detected by design fingerprint, so recovery after a crash between the
    edit and the turn record still advances once). Pass, optional turn
    limit and a 30 s absence grace end it without changing the project.
    Commands carry `turnId`; a stale one is rejected.
  - **N08** each competitor edits a server-held world copied from the room
    design at round start; the shared design stays locked. An attempt is
    evaluated on the server in bounded chunks, one world at a time, with a
    fresh deterministic simulation. Ranking: valid victory, fewer parts,
    fewer ticks; ties share a place. Rival blueprints stay hidden until the
    round ends or the owner shares.
- **Client** a mode panel beside room access: selection for the host, lobby
  with names, roles, ready, invite and leave, a per-mode status line and the
  results table. All strings ship in the 9 languages; server notices travel
  as codes and are translated on the client.
  Keyboard focus stays in the panel when an action removes its own button.
- **Recovery (PRG-S09)** mode, roles, turn, timers (absolute server
  deadlines), competitor worlds, pending evaluations and results reload from
  storage after a reconnect or room restart; pending evaluations restart
  from tick 0 and give the same result.

### 2026-12-25 Complete matches in all four modes (#387, #407, #408)

Browsers played these matches, not people. **The matches with people stay open.**

- **Played** on local commit `20e90d5d` (before the merge), on a local Worker, through the real interface:
  each mode with 2, 4 and 12 separate browser contexts, the last one a phone.
  Every match went from the lobby to the result and into the next round. In
  each one a player left and returned, and the Worker was killed and started
  again in the middle. All 12 passed: `scripts/kinetic-modes-acceptance.ts`.
- **Load** on the earlier local commit `da1c0398`, four rooms at once, 12 members each, for 30 seconds; half of each
  room dropped out and came back. Every member ended with the same round, an
  accepted edit took exactly one turn, and all 120 attempts were checked. The
  slowest 5% of edits settled in 24 ms or more. This is one computer, not a
  network of players: `scripts/kinetic-modes-load.ts`.
- **Faults** a failed mode write changes no role, turn or competitor world:
  `worker/machine-mode-storage-fault.test.ts`.
- **Simultaneous edits** 4 and 12 players move, turn, link and delete at the
  same time; each change lands once: `worker/machine-mode-mixed-edits.test.ts`.
- **Disconnects** after 1, 5 and 30 seconds a player finds their turn order,
  role or machine again, and a build time that runs out ends the round for
  everyone: `worker/machine-mode-disconnect.test.ts`.
- **Found and fixed**
  - An attempt submitted after the build time still counted.
  - Competition could not be played: the editor dropped the snapshot of a
    competitor's machine, and after a restart it reconnected without end.
  - A guest on a mission lost the connection 15 seconds after joining.
  - The host role went to whoever returned first after a restart.
  - A ready player whose connection dropped at the start became a spectator.
  - The timers stood still, a refusal hid its reason, an attempt showed no
    result, and a shared machine was not shown.
- **By design** edits of different parts sent in the same instant settle by
  revision: one is accepted, the others become drafts.
