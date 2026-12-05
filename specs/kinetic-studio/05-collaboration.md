# 05 — Коллаборация, хранение, безопасность и надёжность

## N01 — Авторитетная модель комнаты (P0)

Cloudflare Durable Object per room остаётся источником истины.
Client — намерения и preview, server — валидация и commit, physics,
goal outcome. Нельзя принимать клиентские координаты live physics,
victory, произвольный inventory или чужие права. Не заменять
авторитетную модель CRDT только ради модного стека.

Предлагаемый versioned protocol: hello(protocolVersion, clientId,
resumeToken), snapshot(roomId, revision, runId, phase, blueprint,
levelId/version, participants, rights), command(id, baseRevision,
op, payload), ack(id, revision), reject(id, reason, snapshot/delta),
delta(revision, ops), frame(runId, sequence, tick, poses, events,
goalProgress), presence, ping/pong. Точные типы согласовать в одном
ADR, shared validation. Добавлять поля совместимо; breaking change
имеет version/migration и понятную страницу обновления клиента.

- Надёжные edits идут по revision, unique command ID, idempotency.
  Повтор команды после reconnect не создаёт вторую деталь/связь.
  Дубликаты и устаревшие frames игнорируются. Gap → resync snapshot.
- Ephemeral presence/cursors не хранить как blueprint, не гонять
  через durable storage. Ограничить частоту и expire.
- Во время Run edit запрещён или становится явно отдельным draft;
  одинаковая семантика для всех. Run/Pause/Resume/Reset/level-change
  — атомарные серверные transitions, новый runId отсекает старые frames.
- Pause/resume должен сохранять simulation tick, таймеры и сигнал.
  Если разрыв/hibernation требует reset, явное сообщение и возврат
  к последнему сохранённому чертежу; не выдавать reset за resume.
- Сериализовать изменения комнаты; не допустить межсокетной гонки
  между await storage и изменением level. Согласовать ack только
  после сохранения/commit либо явно показывать unsaved.

Приёмка: 2, 4 и 12 участников; одновременные place/move/rotate/delete,
connection и inventory exhaustion; все получают одинаковый revision,
blueprint и result. При 100 последовательных edits нет потерянных
команд, дублей и расхождения. Тесты fake clock и real WebSocket.

## N02 — Конфликты, история, undo/redo (P0/P1)

- P0: stale revision не перезаписывает более свежую правку, удалённый
  объект не воскресает от позднего drag, concurrent last-slot
  разрешается сервером с понятной причиной проигравшему.
- P1: авторские transactions (single/group), inverse operations,
  undo/redo автора в рамках общей истории. Проверять preconditions:
  если другой игрок изменил объект, безопасно отказать или предложить
  ручное восстановление; не откатывать чужие edits.
- History panel: кто/что/когда, replay и named snapshots, ограничение
  хранения; пользователь может вернуться к snapshot через fork или
  явное действие host с предупреждением участникам.
- Yjs/CRDT рассматривать для текстовых notes/metadata или offline
  collaboration при необходимости. Не применять к авторитетной
  симуляции, бюджетам и win conditions; нужен измеренный benefit.

## N03 — Reconnect и offline (P0)

- Exponential backoff с jitter, heartbeat, visibility resume,
  понятные Connecting/Reconnecting/Offline/Full/Permission denied
  состояния. Не создавать бесконечные сокеты/таймеры.
- Сохранить локальный draft до отправки; при восстановлении
  handshake сравнить revision, deduplicate confirmed ops; если
  конфликт, показать recovery/fork, не терять изменения.
- Late join получает snapshot, current run state, signals,
  goals и последующие frames, а не старый preview. New tab, refresh,
  Android background/foreground, iOS suspend, network switch.
- При закрытии последнего игрока остановить simulation, не держать
  пустую комнату активной; hibernation/storage lifecycle.
- Solo offline (P1): локальная авторитетная симуляция с теми же
  правилами и seed; локальные projects/progress, без заявления
  multiplayer offline. При переходе в online явный upload/fork.

Приёмка: отключение на 1/5/30 секунд, потеря ответов, повтор команды,
reconnect во время run и pause, refresh после победы, server restart,
offline import. Черновик восстанавливается; пользователь видит
состояние, а не бесконечный spinner.

## N04 — Права и совместная работа (P0)

- Room ID криптографически случайный, invite capability/permission
  отдельно от публичного ID. Возможность share view/edit link.
  Host token хранится безопасно, не передаётся другим игрокам
  в snapshot, не логируется. Ротация/отзыв ссылок.
- Роли owner/editor/viewer. Owner выбирает политику запуска
  (owner-only или все editors), смены миссии, reset design и
  публикации. Viewer может двигать камеру, не отправлять edits.
  Права валидируются server-side по каждой команде.
- Presence: уникальное имя, цвет + форма/инициалы, статус,
  selected/dragged objects. Мягкая индикация «друг редактирует»,
  optional short-lived drag lease с expiry; не создавать вечные locks.
- Защита от griefing: owner kick/revoke, read-only, rate limits,
  mute/report для публичного контента. Не вводить открытый чат
  без moderation/child safety; приглашение по ссылке достаточно v1.
- При смене owner/rejoin сохранить ownership и доступ к проекту.
  Не давать случайному гостю уничтожить проект.

Приёмка: viewer cannot mutate, revoked token fails, editor cannot
escalate, room ID guessing/invalid invite не открывает private blueprint,
12 player cap атомарен, reconnect своего участника не крадёт место.
Browser membership is stable across tabs: allow at most two concurrent
sockets per authenticated participant, twelve distinct active participants,
and twelve room sockets total until W01 capacity evidence supports expansion.
Enforce the same policy before membership issuance and again at WebSocket
upgrade. Native/anonymous sockets count individually until platform secure
identity is implemented; never infer identity from IP.

## N05–N08 — Режимы совместной игры (P1)

Подробные правила и приёмка в [09-multiplayer-modes.md](09-multiplayer-modes.md).
N01–N04 — предварительные P0 contracts для всех четырёх режимов.
Роли доступа owner/editor/viewer отделены от игровых специализаций.
Режим комнаты и round/turn state авторитетны; конкурентные worlds
изолированы, победа и scoring только server-side.

## S01 — Blueprint schema и локальное сохранение (P0)

Versioned blueprint: schemaVersion, projectId, stable kind/id, transforms,
params, typed links/ports, levelId/version, metadata, optional thumbnail;
runtime validation shared. Не сериализовать JS/DOM, произвольные URLs
или секреты. Сохранить старые ID и выполнить явные migrations.
Limits: size, parts, links, nested depth, strings, dimensions, numbers.

- Durable storage сохраняет атомарно room design + rev + level + won;
  миграция старых design без level не должна подставлять несовместимую
  миссию. Сначала backup/fixture, затем migrate.
- IndexedDB для локальных проектов, revision snapshots и recovery;
  Dexie/idb рассмотреть, если уменьшает custom complexity. localStorage
  только для маленьких preferences, не для больших blueprint.
- Autosave debounce + max delay, dirty/saving/saved/error status,
  flush on visibility change с учётом ограничений браузера. При quota
  exceeded предоставить экспорт, не терять старую сохранённую копию.
- Import/export JSON с file-size limit, schema version, dry-run validation
  и preview до замены, reject malformed. Битые файлы не ломают app.
- Несколько именованных проектов, rename/delete/duplicate,
  thumbnails отдельно, recovery after crash. Удаление имеет
  подтверждение/undo; retention ясно описан.

Приёмка: round trip, corrupted JSON, unknown kind, older schema,
duplicate ID, missing endpoints, non-finite values, invalid link,
quota error, repeated open/save, simultaneous tabs, refresh mid-save.
Проверить восстановление не менее 20 реальных fixtures.

## S02 — Security, privacy, abuse (P0)

- Runtime schema validation всех client messages и imported designs;
  ограничение payload bytes, rate/burst, quotas на parts/links/bodies/
  constraints, timeout runs, max room count/resource policies.
- Проверка допустимых WebSocket origins и capability; HTTPS/WSS;
  никакие секреты в client bundle. Escape text, запрет HTML/JS в именах
  уровней; CSP, безопасные headers, dependency audit и lockfile.
- Не хранить исходный токен/личные данные в телеметрии, не публично
  индексировать private rooms. Privacy notice, удаление проектов и
  разумный retention; public community отдельно с moderation.
- Учитывать семейную аудиторию: без ненужных персональных данных,
  voice/chat не обязательны, публичные тексты имеют фильтр/report.
- Budget abuse: ограничения одновременных активных комнат,
  background shutdown, max physics work, malformed/fuzz messages,
  oversized/recursive payloads, отказ без падения Worker.
- Перед релизом проверить применимые платформенные privacy, store
  и consent requirements по актуальной документации; этот документ
  не заменяет юридическую проверку.

Приёмка: тесты forged win, forged inventory, replay command, stale
revision, unauthorized delete/run, XSS strings, oversized frames,
invalid IDs, rate abuse, reconnect storm. Нет критических/высоких
неустранённых уязвимостей; остаточные риски документированы.
